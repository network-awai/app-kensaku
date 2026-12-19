// In-process OSDK action runtime driven by an OntologySpec.
// Every action goes VALIDATE_ONLY -> VALIDATE_AND_EXECUTE, bound by a digest,
// with type / enum / length / range / domain validation, the KOTOBA-164 consent
// gate, Green-Cross (ADR-2608130100) and Credential Cards (ADR-0093) fail-closed.
import { sha256Hex } from "./sha256.mts";
import { checkConsent, type ConsentGrant, type ConsentScope } from "./consent.mts";
import { CREDENTIAL_CARDS_ADR, GREEN_CROSS_ADR, type ExecutionMode } from "./constants.mts";
import type { ActionContext, ActionSpec, ObjectSpec, OntologySpec, PropSpec } from "./oac-spec.mts";

const SECRET_PATTERNS = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\blin_api_[A-Za-z0-9_]{16,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----/,
];

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey",
  "private_key",
  "passphrase",
  "secret",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "authorization",
  "cookie",
]);

const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

export type Row = Record<string, unknown>;

export interface ActionReceipt {
  readonly actionApiName: string;
  readonly kind: ActionSpec["kind"];
  readonly objectType: string;
  readonly primaryKeyValue: string;
  readonly executionMode: ExecutionMode;
  readonly validationDigest: string;
  readonly consentScope: ConsentScope;
  readonly egressPermitted: false;
  readonly proposalOnly: true;
  readonly recordedAt: string;
}

export interface OsdkActionResult {
  readonly ok: boolean;
  readonly reason?: string;
  readonly validationDigest?: string;
  readonly receipt?: ActionReceipt;
  readonly record?: Row;
}

export interface ExecuteOptions {
  readonly validationDigest?: string;
  readonly consent?: ConsentGrant;
}

/** Writable view handed to action effects (cascades and derived records). */
export interface Transaction extends ActionContext {
  put(objectType: string, row: Row): void;
  remove(objectType: string, primaryKey: string): void;
}

export type ActionEffect = (params: Readonly<Row>, tx: Transaction, record: Row | undefined) => void;

export interface RuntimeOptions {
  readonly now?: () => string;
  readonly effects?: Readonly<Record<string, ActionEffect>>;
}

export function canonicalJson(value: unknown): string {
  const norm = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(norm);
    if (v !== null && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const k of Object.keys(v as Row).sort()) {
        const x = (v as Row)[k];
        if (x !== undefined) out[k] = norm(x);
      }
      return out;
    }
    return v;
  };
  return JSON.stringify(norm(value));
}

export function computeValidationDigest(actionApiName: string, params: Readonly<Row>): string {
  return sha256Hex(canonicalJson({ actionApiName, params }));
}

export function assertGreenCrossSafe(params: Readonly<Row>): void {
  if (params.egressPermitted === true) {
    throw new Error(`Green-Cross violation (${GREEN_CROSS_ADR}): egressPermitted=true rejected fail-closed`);
  }
  for (const [k, v] of Object.entries(params)) {
    if (FORBIDDEN_CREDENTIAL_KEYS.has(k.toLowerCase())) {
      throw new Error(`Credential Cards violation (${CREDENTIAL_CARDS_ADR}): forbidden key "${k}"`);
    }
    if (typeof v === "string" && SECRET_PATTERNS.some((re) => re.test(v))) {
      throw new Error(`Credential Cards violation (${CREDENTIAL_CARDS_ADR}): secret pattern in "${k}"`);
    }
  }
}

function checkProp(name: string, prop: PropSpec, value: unknown): string | undefined {
  switch (prop.kind) {
    case "string":
      if (typeof value !== "string") return `${name} must be a string`;
      if (prop.required && !value.trim()) return `${name} must not be empty`;
      if (prop.enum && !prop.enum.includes(value)) return `${name} must be one of ${prop.enum.join(", ")}`;
      if (prop.maxLength !== undefined && value.length > prop.maxLength) return `${name} exceeds ${prop.maxLength} characters`;
      if (prop.pattern !== undefined && !new RegExp(prop.pattern, "u").test(value)) return `${name} has an invalid format`;
      return undefined;
    case "integer":
    case "double":
      if (typeof value !== "number" || !Number.isFinite(value)) return `${name} must be a number`;
      if (prop.kind === "integer" && !Number.isInteger(value)) return `${name} must be an integer`;
      if (prop.min !== undefined && value < prop.min) return `${name} must be >= ${prop.min}`;
      if (prop.max !== undefined && value > prop.max) return `${name} must be <= ${prop.max}`;
      return undefined;
    case "boolean":
      return typeof value === "boolean" ? undefined : `${name} must be a boolean`;
    case "timestamp":
      return typeof value === "string" && ISO_TIMESTAMP.test(value) && Number.isFinite(Date.parse(value))
        ? undefined
        : `${name} must be an ISO-8601 UTC timestamp`;
  }
}

export function createOntologyRuntime(spec: OntologySpec, options: RuntimeOptions = {}) {
  const now = options.now ?? (() => new Date().toISOString());
  const objectSpecs = new Map<string, ObjectSpec>(spec.objects.map((o) => [o.apiName, o]));
  const actionSpecs = new Map<string, ActionSpec>(spec.actions.map((a) => [a.apiName, a]));
  const stores = new Map<string, Map<string, Row>>(spec.objects.map((o) => [o.apiName, new Map()]));
  const receipts: ActionReceipt[] = [];

  const get = (objectType: string, pk: string) => stores.get(objectType)?.get(pk);
  const list = (objectType: string) => Array.from(stores.get(objectType)?.values() ?? []);

  function admit(actionApiName: string, params: Readonly<Row>, opts: ExecuteOptions, at: string) {
    const action = actionSpecs.get(actionApiName);
    if (!action) return { ok: false as const, reason: `Unknown action: ${actionApiName}` };
    const object = objectSpecs.get(action.objectType);
    if (!object) return { ok: false as const, reason: `Unregistered objectType: ${action.objectType}` };
    try {
      assertGreenCrossSafe(params);
    } catch (err) {
      return { ok: false as const, reason: err instanceof Error ? err.message : String(err) };
    }
    const pk = params[object.primaryKey];
    if (typeof pk !== "string" || !pk.trim()) {
      return { ok: false as const, reason: `Missing required primary key "${object.primaryKey}"` };
    }
    const allowed = new Set<string>([object.primaryKey, ...(action.kind === "delete" ? [] : (action.params ?? []))]);
    for (const key of Object.keys(params)) {
      if (!allowed.has(key)) return { ok: false as const, reason: `Unexpected parameter "${key}" for ${actionApiName}` };
    }
    for (const name of action.requiredParams ?? []) {
      if (params[name] === undefined || params[name] === null) {
        return { ok: false as const, reason: `Missing required parameter "${name}"` };
      }
    }
    for (const [name, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      const prop = object.properties[name];
      const problem = prop ? checkProp(name, prop, value) : `Unknown property "${name}"`;
      if (problem) return { ok: false as const, reason: problem };
    }
    const exists = stores.get(object.apiName)?.has(pk) ?? false;
    if (action.kind === "create" && exists) return { ok: false as const, reason: `Duplicate ${object.apiName} primary key: ${pk}` };
    if (action.kind !== "create" && !exists) return { ok: false as const, reason: `${object.apiName} not found: ${pk}` };
    if (action.kind === "modify" && Object.keys(params).length < 2) {
      return { ok: false as const, reason: `${actionApiName} changes nothing` };
    }
    const ctx: ActionContext = { now: at, get, list };
    const domainProblem = action.validate?.(params, ctx);
    if (domainProblem) return { ok: false as const, reason: domainProblem };
    const profile = typeof action.consent === "function" ? action.consent(params) : action.consent;
    let consentScope: ConsentScope = "none";
    if (profile) {
      const consent = checkConsent(profile, opts.consent, at);
      if (!consent.ok) return { ok: false as const, reason: consent.reason };
      consentScope = consent.required;
    }
    return { ok: true as const, action, object, pk, consentScope };
  }

  function validateOnly(actionApiName: string, params: Readonly<Row>, opts: ExecuteOptions = {}): OsdkActionResult {
    const admitted = admit(actionApiName, params, opts, now());
    if (!admitted.ok) return admitted;
    return { ok: true, validationDigest: computeValidationDigest(actionApiName, params) };
  }

  function execute(actionApiName: string, params: Readonly<Row>, opts: ExecuteOptions = {}): OsdkActionResult {
    const at = now();
    const admitted = admit(actionApiName, params, opts, at);
    if (!admitted.ok) return admitted;
    const digest = computeValidationDigest(actionApiName, params);
    if (opts.validationDigest !== digest) {
      return { ok: false, reason: "Validation digest missing or mismatched: run VALIDATE_ONLY with the same payload first" };
    }
    const { action, object, pk, consentScope } = admitted;
    const store = stores.get(object.apiName)!;
    let record: Row | undefined;
    if (action.kind === "delete") {
      record = store.get(pk);
      store.delete(pk);
    } else {
      const previous = store.get(pk) ?? {};
      record = { ...previous, ...params };
      if ("createdAt" in object.properties && record.createdAt === undefined) record.createdAt = at;
      if ("updatedAt" in object.properties) record.updatedAt = at;
      store.set(pk, record);
    }
    const tx: Transaction = {
      now: at,
      get,
      list,
      put(objectType, row) {
        const o = objectSpecs.get(objectType);
        if (!o) throw new Error(`Effect wrote unknown objectType ${objectType}`);
        stores.get(objectType)!.set(String(row[o.primaryKey]), row);
      },
      remove(objectType, key) {
        stores.get(objectType)?.delete(key);
      },
    };
    options.effects?.[actionApiName]?.(params, tx, record);
    const receipt: ActionReceipt = {
      actionApiName,
      kind: action.kind,
      objectType: object.apiName,
      primaryKeyValue: pk,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest: digest,
      consentScope,
      egressPermitted: false,
      proposalOnly: true,
      recordedAt: at,
    };
    receipts.push(receipt);
    return { ok: true, validationDigest: digest, receipt, record };
  }

  /** Convenience: VALIDATE_ONLY then VALIDATE_AND_EXECUTE with the same payload. */
  function run(actionApiName: string, params: Readonly<Row>, opts: Omit<ExecuteOptions, "validationDigest"> = {}) {
    const dry = validateOnly(actionApiName, params, opts);
    if (!dry.ok) return dry;
    return execute(actionApiName, params, { ...opts, validationDigest: dry.validationDigest });
  }

  /** Plain copy of every stored row, keyed by object type (for on-device persistence). */
  function snapshot(): Record<string, Row[]> {
    return Object.fromEntries([...stores].map(([type, rows]) => [type, [...rows.values()].map((r) => ({ ...r }))]));
  }

  /** Replaces the stores with a snapshot; unknown types or rows without a primary key fail closed. */
  function restore(data: Readonly<Record<string, readonly Row[]>>): void {
    const next = new Map<string, Map<string, Row>>(spec.objects.map((o) => [o.apiName, new Map()]));
    for (const [type, rows] of Object.entries(data)) {
      const o = objectSpecs.get(type);
      if (!o || !Array.isArray(rows)) throw new Error(`Snapshot holds unknown objectType ${type}`);
      for (const row of rows) {
        const pk = row?.[o.primaryKey];
        if (typeof pk !== "string" || !pk) throw new Error(`Snapshot row of ${type} has no primary key`);
        next.get(type)!.set(pk, { ...row });
      }
    }
    for (const [type, rows] of next) stores.set(type, rows);
  }

  return { spec, validateOnly, execute, run, get, list, snapshot, restore, getReceipts: () => [...receipts] };
}

export type OntologyRuntime = ReturnType<typeof createOntologyRuntime>;
