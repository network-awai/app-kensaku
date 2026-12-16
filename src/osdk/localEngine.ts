// On-device ontology engine: the Foundry v2 REST subset that @osdk/client and
// @osdk/react call, answered in-process from this repo's osdk/runtime.mts.
// No request ever leaves the device: the client is created with this fetch,
// and any path outside the ontology fails closed with 404.
//
// Thin adapter, same shape as Palantir OSDK: metadata comes from the
// generated osdk/ontology-metadata.json, actions go VALIDATE_ONLY ->
// VALIDATE_AND_EXECUTE through the spec-driven runtime (validation, Green-Cross,
// Credential Cards, KOTOBA-164 consent), Functions run the repo's pure
// implementations in osdk/functions.mts.
import { createClient, type Client } from "@osdk/client";
import { evaluateConsentScope, type ConsentGrant, type ConsentScope } from "../../osdk/consent.mts";
import type { OntologySpec } from "../../osdk/oac-spec.mts";
import { createOntologyRuntime, type ActionEffect, type OntologyRuntime, type Row } from "../../osdk/runtime.mts";

export const LOCAL_ORIGIN = "https://ontology.awai.local";

/** Reader handed to Function implementations. */
export interface ObjectReader {
  list(objectType: string): ReadonlyArray<Row>;
}

export type FunctionImpl = (reader: ObjectReader, params: Record<string, unknown>, now: string) => unknown;

/** Minimal key/value store: localStorage in the WebView, a Map in tests. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

type JsonRecord = Record<string, unknown>;

interface OntologyMetadataFile {
  ontology: { apiName: string; rid: string; displayName: string; description?: string };
  objectTypes: Record<string, { objectType: { apiName: string; primaryKey: string; titleProperty?: string; properties: JsonRecord }; linkTypes: LinkTypeMeta[] } & JsonRecord>;
  actionTypes: Record<string, JsonRecord>;
  queryTypes: Record<string, { apiName: string; output: QueryType; parameters: JsonRecord } & JsonRecord>;
  interfaceTypes: Record<string, unknown> | unknown[];
  sharedPropertyTypes: Record<string, unknown> | unknown[];
}

interface LinkTypeMeta {
  apiName: string;
  cardinality: "ONE" | "MANY";
  foreignKeyPropertyApiName?: string;
  objectTypeApiName: string;
}

type QueryType = { type: string; subType?: QueryType; objectApiName?: string; objectTypeApiName?: string; fields?: Array<{ name: string; fieldType: QueryType }>; unionTypes?: QueryType[] };

interface WhereNode {
  type: string;
  field?: string;
  propertyIdentifier?: { type: string; apiName?: string };
  value?: unknown;
}

interface ObjectSetNode {
  type: string;
  objectType?: string;
  objectSet?: ObjectSetNode;
  objectSets?: ObjectSetNode[];
  where?: WhereNode;
  link?: string;
}

export interface EngineAuditEntry {
  readonly method: string;
  readonly path: string;
  readonly mode?: string;
  readonly actionApiName?: string;
  readonly result?: "VALID" | "INVALID";
}

export interface LocalEngineOptions {
  readonly spec: OntologySpec;
  readonly effects?: Readonly<Record<string, ActionEffect>>;
  readonly functions: Readonly<Record<string, FunctionImpl>>;
  readonly metadata: unknown;
  readonly storage?: KeyValueStore;
  readonly storageKey: string;
  readonly now?: () => string;
  /** Maps runtime (English) reasons to the text shown to people. */
  readonly translate?: (reason: string) => string;
}

const json = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), { status, headers: { "content-type": "application/json" } });

const notFound = (errorName = "NotFound") => json({ errorCode: "NOT_FOUND", errorName, parameters: {} }, 404);

function fieldOf(node: WhereNode): string | undefined {
  return node.field ?? node.propertyIdentifier?.apiName;
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

function matches(row: Row, node: WhereNode | undefined): boolean {
  if (!node) return true;
  const field = fieldOf(node);
  const v = field ? row[field] : undefined;
  const q = node.value;
  switch (node.type) {
    case "eq":
      return v === q;
    case "in":
      return Array.isArray(q) && q.includes(v);
    case "gt":
      return v != null && q != null && compare(v, q) > 0;
    case "gte":
      return v != null && q != null && compare(v, q) >= 0;
    case "lt":
      return v != null && q != null && compare(v, q) < 0;
    case "lte":
      return v != null && q != null && compare(v, q) <= 0;
    case "isNull":
      return q ? v == null : v != null;
    case "startsWith":
      return typeof v === "string" && typeof q === "string" && v.toLowerCase().startsWith(q.toLowerCase());
    case "containsAnyTerm":
    case "containsAllTerms": {
      if (typeof v !== "string" || typeof q !== "string") return false;
      const hay = v.toLowerCase();
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      return node.type === "containsAnyTerm" ? terms.some((t) => hay.includes(t)) : terms.every((t) => hay.includes(t));
    }
    case "containsAllTermsInOrder":
      return typeof v === "string" && typeof q === "string" && v.toLowerCase().includes(q.toLowerCase());
    case "and":
      return Array.isArray(q) && (q as WhereNode[]).every((c) => matches(row, c));
    case "or":
      return Array.isArray(q) && (q as WhereNode[]).some((c) => matches(row, c));
    case "not":
      return !matches(row, q as WhereNode);
    default:
      // Unknown filters fail closed: nothing matches.
      return false;
  }
}

export class LocalOntologyEngine {
  readonly runtime: OntologyRuntime;
  readonly metadata: OntologyMetadataFile;
  readonly ontologyRid: string;
  readonly auditLog: EngineAuditEntry[] = [];
  private readonly functions: Readonly<Record<string, FunctionImpl>>;
  private readonly storage?: KeyValueStore;
  private readonly storageKey: string;
  private readonly now: () => string;
  private readonly translate: (reason: string) => string;
  private readonly pendingConsent = new Map<string, ConsentGrant>();
  private readonly listeners = new Set<() => void>();
  readonly loadError: string | undefined;

  constructor(options: LocalEngineOptions) {
    this.metadata = options.metadata as OntologyMetadataFile;
    this.ontologyRid = this.metadata.ontology.rid;
    this.functions = options.functions;
    this.storage = options.storage;
    this.storageKey = options.storageKey;
    this.now = options.now ?? (() => new Date().toISOString());
    this.translate = options.translate ?? ((r) => r);
    this.runtime = createOntologyRuntime(options.spec, { now: this.now, effects: options.effects });
    let loadError: string | undefined;
    const raw = this.storage?.getItem(this.storageKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { schema?: string; objects?: Record<string, Row[]> };
        if (parsed.schema !== "awai.ontology.snapshot.v1" || !parsed.objects) throw new Error("bad snapshot schema");
        this.runtime.restore(parsed.objects);
      } catch (err) {
        // Keep the stored bytes untouched and refuse to overwrite them.
        loadError = err instanceof Error ? err.message : String(err);
      }
    }
    this.loadError = loadError;
  }

  /** True when the store is empty (first start). */
  isEmpty(): boolean {
    return Object.values(this.runtime.snapshot()).every((rows) => rows.length === 0);
  }

  /** Subscribe to committed changes (used to refresh Function results). */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Wire action name for an SDK definition name (the generator camel-cases "run-query" to "runQuery"). */
  actionName(name: string): string {
    const camel = (x: string) => x.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
    return this.runtime.spec.actions.find((a) => a.apiName === name || camel(a.apiName) === name)?.apiName ?? name;
  }

  /** The KOTOBA-164 consent scope an action needs for these runtime parameters. */
  requiredConsent(actionApiName: string, params: Readonly<Row>): ConsentScope {
    actionApiName = this.actionName(actionApiName);
    const action = this.runtime.spec.actions.find((a) => a.apiName === actionApiName);
    if (!action?.consent) return "none";
    const profile = typeof action.consent === "function" ? action.consent(params) : action.consent;
    return evaluateConsentScope(profile);
  }

  /** Records the consent the person just gave in the UI; used once by the next apply of that action. */
  grantConsent(actionApiName: string, grant: Omit<ConsentGrant, "grantedAt">): void {
    this.pendingConsent.set(this.actionName(actionApiName), { ...grant, grantedAt: this.now() });
  }

  /** Runtime parameters for an OSDK action call (object parameters become primary keys). */
  toRuntimeParams(actionApiName: string, parameters: Readonly<JsonRecord>): Row {
    actionApiName = this.actionName(actionApiName);
    const action = this.runtime.spec.actions.find((a) => a.apiName === actionApiName);
    const object = action ? this.runtime.spec.objects.find((o) => o.apiName === action.objectType) : undefined;
    const out: Row = {};
    for (const [key, value] of Object.entries(parameters)) {
      if (value === null || value === undefined) continue;
      if ((key === "objectToModifyParameter" || key === "objectToDeleteParameter") && object) {
        out[object.primaryKey] = typeof value === "object" ? (value as JsonRecord).$primaryKey ?? (value as JsonRecord)[object.primaryKey] : value;
        continue;
      }
      out[key] = value;
    }
    return out;
  }

  private persist(): void {
    if (!this.storage) return;
    if (this.loadError) throw new Error("stored-state-unreadable");
    this.storage.setItem(this.storageKey, JSON.stringify({ schema: "awai.ontology.snapshot.v1", objects: this.runtime.snapshot() }));
  }

  private objectMeta(type: string) {
    return this.metadata.objectTypes[type];
  }

  private toWire(type: string, row: Row, includeRid: boolean): JsonRecord {
    const meta = this.objectMeta(type)!.objectType;
    const pk = String(row[meta.primaryKey]);
    const titleProp = meta.titleProperty ?? this.runtime.spec.objects.find((o) => o.apiName === type)?.title ?? meta.primaryKey;
    const out: JsonRecord = { ...row, __apiName: type, __primaryKey: pk, __title: String(row[titleProp] ?? pk) };
    if (includeRid) out.__rid = `ri.awai.local.object.${type}.${pk}`;
    return out;
  }

  private rowsOf(type: string): Row[] {
    return this.objectMeta(type) ? [...this.runtime.list(type)] : [];
  }

  private traverse(type: string, rows: Row[], linkName: string): { type: string; rows: Row[] } {
    const link = this.objectMeta(type)?.linkTypes.find((l) => l.apiName === linkName);
    if (!link) return { type: "", rows: [] };
    const target = link.objectTypeApiName;
    const targetMeta = this.objectMeta(target);
    if (!targetMeta) return { type: target, rows: [] };
    const fk = link.foreignKeyPropertyApiName;
    const sourcePk = this.objectMeta(type)!.objectType.primaryKey;
    const targetPk = targetMeta.objectType.primaryKey;
    if (!fk) return { type: target, rows: [] };
    if (link.cardinality === "ONE") {
      const keys = new Set<unknown>(rows.map((r) => r[fk]).filter((v) => v != null));
      return { type: target, rows: this.rowsOf(target).filter((t) => keys.has(t[targetPk])) };
    }
    const keys = new Set<unknown>(rows.map((r) => r[sourcePk]));
    return { type: target, rows: this.rowsOf(target).filter((t) => keys.has(t[fk])) };
  }

  private evaluate(node: ObjectSetNode | undefined): { type: string; rows: Row[] } {
    if (!node) return { type: "", rows: [] };
    switch (node.type) {
      case "base":
        return { type: node.objectType ?? "", rows: this.rowsOf(node.objectType ?? "") };
      case "filter": {
        const inner = this.evaluate(node.objectSet);
        return { type: inner.type, rows: inner.rows.filter((r) => matches(r, node.where)) };
      }
      case "searchAround": {
        const inner = this.evaluate(node.objectSet);
        return this.traverse(inner.type, inner.rows, node.link ?? "");
      }
      case "union":
      case "intersect":
      case "subtract": {
        const sets = (node.objectSets ?? []).map((s) => this.evaluate(s));
        const type = sets[0]?.type ?? "";
        const pk = this.objectMeta(type)?.objectType.primaryKey ?? "";
        const keyed = sets.map((s) => new Map(s.rows.map((r) => [String(r[pk]), r])));
        if (keyed.length === 0) return { type, rows: [] };
        if (node.type === "union") {
          const all = new Map<string, Row>();
          for (const m of keyed) for (const [k, r] of m) all.set(k, r);
          return { type, rows: [...all.values()] };
        }
        const [first, ...rest] = keyed;
        const keep = node.type === "intersect"
          ? (k: string) => rest.every((m) => m.has(k))
          : (k: string) => !rest.some((m) => m.has(k));
        return { type, rows: [...first!].filter(([k]) => keep(k)).map(([, r]) => r) };
      }
      default:
        return { type: "", rows: [] };
    }
  }

  private loadObjects(body: JsonRecord): Response {
    const { type, rows } = this.evaluate(body.objectSet as ObjectSetNode);
    const fields = ((body.orderBy as { fields?: Array<{ field: string; direction?: string }> } | undefined)?.fields ?? []);
    const sorted = [...rows].sort((a, b) => {
      for (const { field, direction } of fields) {
        const av = a[field];
        const bv = b[field];
        if (av === bv) continue;
        if (av == null) return 1;
        if (bv == null) return -1;
        const c = compare(av, bv);
        if (c !== 0) return direction === "desc" ? -c : c;
      }
      return 0;
    });
    const offset = Math.max(0, Number.parseInt(String(body.pageToken ?? "0"), 10) || 0);
    const size = typeof body.pageSize === "number" && body.pageSize > 0 ? body.pageSize : 1000;
    const page = sorted.slice(offset, offset + size);
    const next = offset + page.length < sorted.length ? String(offset + page.length) : undefined;
    return json({
      data: page.map((r) => this.toWire(type, r, body.excludeRid !== true)),
      nextPageToken: next,
      totalCount: String(sorted.length),
    });
  }

  private invalid(message: string): JsonRecord {
    return {
      result: "INVALID",
      submissionCriteria: [{ configuredFailureMessage: this.translate(message), result: "INVALID" }],
      parameters: {},
    };
  }

  private apply(actionApiName: string, body: JsonRecord): Response {
    actionApiName = this.actionName(actionApiName);
    if (!this.metadata.actionTypes[actionApiName]) return notFound("ActionTypeNotFound");
    const options = (body.options ?? {}) as { mode?: string };
    const mode = options.mode ?? "VALIDATE_AND_EXECUTE";
    const params = this.toRuntimeParams(actionApiName, (body.parameters ?? {}) as JsonRecord);
    const consent = this.pendingConsent.get(actionApiName);
    if (this.loadError) {
      this.auditLog.push({ method: "POST", path: `actions/${actionApiName}`, mode, actionApiName, result: "INVALID" });
      return json({ validation: this.invalid("stored-state-unreadable") });
    }
    const dry = this.runtime.validateOnly(actionApiName, params, { consent });
    const result = dry.ok ? "VALID" : "INVALID";
    this.auditLog.push({ method: "POST", path: `actions/${actionApiName}`, mode, actionApiName, result });
    if (!dry.ok) return json({ validation: this.invalid(dry.reason ?? "invalid") });
    const validation = { result: "VALID", submissionCriteria: [], parameters: {} };
    if (mode === "VALIDATE_ONLY") return json({ validation });
    const before = this.runtime.snapshot();
    const done = this.runtime.execute(actionApiName, params, { consent, validationDigest: dry.validationDigest });
    this.pendingConsent.delete(actionApiName);
    if (!done.ok) return json({ validation: this.invalid(done.reason ?? "invalid") });
    try {
      this.persist();
    } catch (err) {
      this.runtime.restore(before);
      return json({ validation: this.invalid(err instanceof Error ? err.message : String(err)) });
    }
    const edits = this.diff(before, this.runtime.snapshot());
    for (const l of this.listeners) l();
    return json({
      validation,
      edits: {
        type: "edits",
        edits,
        addedObjectCount: edits.filter((e) => e.type === "addObject").length,
        modifiedObjectsCount: edits.filter((e) => e.type === "modifyObject").length,
        deletedObjectsCount: edits.filter((e) => e.type === "deleteObject").length,
        addedLinksCount: 0,
        deletedLinksCount: 0,
        editedObjectTypes: [...new Set(edits.map((e) => e.objectType))],
      },
    });
  }

  private diff(before: Record<string, Row[]>, after: Record<string, Row[]>) {
    const edits: Array<{ type: "addObject" | "modifyObject" | "deleteObject"; objectType: string; primaryKey: string }> = [];
    for (const type of Object.keys(after)) {
      const pk = this.objectMeta(type)?.objectType.primaryKey;
      if (!pk) continue;
      const old = new Map((before[type] ?? []).map((r) => [String(r[pk]), JSON.stringify(r)]));
      const now = new Map((after[type] ?? []).map((r) => [String(r[pk]), JSON.stringify(r)]));
      for (const [k, v] of now) {
        if (!old.has(k)) edits.push({ type: "addObject", objectType: type, primaryKey: k });
        else if (old.get(k) !== v) edits.push({ type: "modifyObject", objectType: type, primaryKey: k });
      }
      for (const k of old.keys()) if (!now.has(k)) edits.push({ type: "deleteObject", objectType: type, primaryKey: k });
    }
    return edits;
  }

  private toQueryValue(type: QueryType, value: unknown): unknown {
    if (value == null) return null;
    switch (type.type) {
      case "array":
      case "set":
        return Array.isArray(value) ? value.map((v) => this.toQueryValue(type.subType!, v)) : [];
      case "object": {
        const target = type.objectTypeApiName ?? type.objectApiName ?? "";
        const pk = this.objectMeta(target)?.objectType.primaryKey ?? "";
        return typeof value === "object" ? (value as Row)[pk] : value;
      }
      case "struct": {
        const out: JsonRecord = {};
        for (const f of type.fields ?? []) {
          const v = (value as JsonRecord)[f.name];
          if (v !== undefined) out[f.name] = this.toQueryValue(f.fieldType, v);
        }
        return out;
      }
      default:
        return value;
    }
  }

  private execute(queryApiName: string, body: JsonRecord): Response {
    const meta = this.metadata.queryTypes[queryApiName];
    const impl = this.functions[queryApiName];
    if (!meta || !impl) return notFound("QueryNotFound");
    this.auditLog.push({ method: "POST", path: `queries/${queryApiName}` });
    try {
      const value = impl(this.runtime, (body.parameters ?? {}) as JsonRecord, this.now());
      return json({ value: this.toQueryValue(meta.output, value) });
    } catch (err) {
      return json({ errorCode: "INVALID_ARGUMENT", errorName: "QueryEncounteredUserFacingError", parameters: { message: this.translate(String(err)) } }, 400);
    }
  }

  readonly fetch: typeof fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), LOCAL_ORIGIN);
    if (url.origin !== LOCAL_ORIGIN) return notFound();
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();
    const raw = input instanceof Request ? await input.clone().text() : typeof init?.body === "string" ? init.body : "";
    const body = raw ? (JSON.parse(raw) as JsonRecord) : {};
    const path = url.pathname;
    const ontology = { ...this.metadata.ontology };
    if (method === "GET" && path === "/api/v2/ontologies") return json({ data: [ontology] });
    const prefixes = [`/api/v2/ontologies/${this.ontologyRid}`, `/api/v2/ontologies/${ontology.apiName}`];
    const prefix = prefixes.find((p) => path === p || path.startsWith(p + "/"));
    if (!prefix) return notFound();
    const rest = path.slice(prefix.length);
    const seg = rest.split("/").filter(Boolean).map(decodeURIComponent);
    this.auditLog.push({ method, path: rest });

    if (method === "GET" && seg.length === 0) return json(ontology);
    if (method === "GET" && seg[0] === "fullMetadata") {
      return json({
        ontology,
        objectTypes: this.metadata.objectTypes,
        actionTypes: this.metadata.actionTypes,
        queryTypes: this.metadata.queryTypes,
        interfaceTypes: {},
        sharedPropertyTypes: {},
        valueTypes: {},
      });
    }
    if (method === "GET" && seg[0] === "objectTypes" && seg.length === 1) {
      return json({ data: Object.values(this.metadata.objectTypes).map((o) => o.objectType) });
    }
    if (method === "GET" && seg[0] === "objectTypes" && seg[2] === "fullMetadata") {
      const meta = this.objectMeta(seg[1]!);
      return meta ? json(meta) : notFound("ObjectTypeNotFound");
    }
    if (method === "GET" && seg[0] === "objectTypes" && seg.length === 2) {
      const meta = this.objectMeta(seg[1]!);
      return meta ? json(meta.objectType) : notFound("ObjectTypeNotFound");
    }
    if (method === "GET" && seg[0] === "objectTypes" && seg[2] === "outgoingLinkTypes") {
      const meta = this.objectMeta(seg[1]!);
      if (!meta) return notFound("ObjectTypeNotFound");
      if (seg[3]) {
        const link = meta.linkTypes.find((l) => l.apiName === seg[3]);
        return link ? json(link) : notFound("LinkTypeNotFound");
      }
      return json({ data: meta.linkTypes });
    }
    if (method === "GET" && seg[0] === "actionTypes" && seg.length >= 2) {
      const meta = this.metadata.actionTypes[seg[1]!];
      return meta ? json(meta) : notFound("ActionTypeNotFound");
    }
    if (method === "GET" && seg[0] === "queryTypes" && seg.length === 2) {
      const meta = this.metadata.queryTypes[seg[1]!];
      return meta ? json(meta) : notFound("QueryTypeNotFound");
    }
    if (method === "GET" && seg[0] === "interfaceTypes") {
      return seg.length === 1 ? json({ data: [] }) : notFound("InterfaceTypeNotFound");
    }
    if (method === "GET" && seg[0] === "objects" && seg.length === 3) {
      const meta = this.objectMeta(seg[1]!);
      const row = meta ? this.runtime.get(seg[1]!, seg[2]!) : undefined;
      return row ? json(this.toWire(seg[1]!, row, true)) : notFound("ObjectNotFound");
    }
    if (method === "GET" && seg[0] === "objects" && seg[3] === "links" && seg.length >= 5) {
      const row = this.runtime.get(seg[1]!, seg[2]!);
      if (!row) return notFound("ObjectNotFound");
      const { type, rows } = this.traverse(seg[1]!, [row], seg[4]!);
      const pk = this.objectMeta(type)?.objectType.primaryKey;
      if (seg[5]) {
        const hit = rows.find((r) => pk && String(r[pk]) === seg[5]);
        return hit ? json(this.toWire(type, hit, true)) : notFound("LinkedObjectNotFound");
      }
      return json({ data: rows.map((r) => this.toWire(type, r, true)), totalCount: String(rows.length) });
    }
    if (method === "POST" && seg[0] === "objectSets" && (seg[1] === "loadObjects" || seg[1] === "loadObjectsMultipleObjectTypes" || seg[1] === "loadObjectsOrInterfaces")) {
      return this.loadObjects(body);
    }
    if (method === "POST" && seg[0] === "objectSets" && seg[1] === "aggregate") {
      const { rows } = this.evaluate(body.objectSet as ObjectSetNode);
      return json({ accuracy: "ACCURATE", data: [{ group: {}, metrics: [{ name: "count", value: rows.length }] }] });
    }
    if (method === "POST" && seg[0] === "actions" && seg[2] === "apply") return this.apply(seg[1]!, body);
    if (method === "POST" && seg[0] === "queries" && seg[2] === "execute") return this.execute(seg[1]!, body);
    return notFound();
  };

  createOsdkClient(): Client {
    return createClient(LOCAL_ORIGIN, this.ontologyRid, async () => "awai-on-device", {}, this.fetch);
  }
}
