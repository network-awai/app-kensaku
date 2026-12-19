// Kensaku query types (OSDK Functions). Each Function has a QueryTypeV2
// declaration (merged into the generated SDK metadata by generate-sdk.mts)
// and a pure implementation over the ontology's objects.
import type { QueryDataType, QueryTypeV2 } from "@osdk/foundry.ontologies";
import { SOURCE_KINDS } from "./ontology-spec.mts";

export type Row = Record<string, unknown>;
export interface ObjectReader {
  list(objectType: string): ReadonlyArray<Row>;
}

const FUNCTION_VERSION = "1.0.0";
const rid = (name: string) => `ri.function-registry.main.function.network-awai-app-kensaku.${name}`;
const string = { type: "string" } as const;
const integer = { type: "integer" } as const;
const timestamp = { type: "timestamp" } as const;
const optionalString: QueryDataType = { type: "union", unionTypes: [{ type: "string" }, { type: "null" }] };
const objectOf = (apiName: string) => ({ type: "object", objectApiName: apiName, objectTypeApiName: apiName }) as const;

export const QUERY_TYPES: Record<string, QueryTypeV2> = {
  search: {
    apiName: "search",
    displayName: "Search",
    description: "Ranked documents for a query across the web and the enabled sibling-app sources.",
    parameters: {
      queryText: { dataType: string, required: true, description: "What the user typed." },
      sourceKinds: { dataType: { type: "array", subType: string }, required: false, description: "Limit to these source kinds (empty = all)." },
      limit: { dataType: integer, required: false, description: "Maximum results (1-100)." },
    },
    output: {
      type: "array",
      subType: {
        type: "struct",
        fields: [
          { name: "documentId", fieldType: string },
          { name: "title", fieldType: string },
          { name: "sourceKind", fieldType: string },
          { name: "rank", fieldType: integer },
          { name: "score", fieldType: { type: "double" } },
          { name: "snippet", fieldType: optionalString },
          { name: "url", fieldType: optionalString },
        ],
      },
    },
    rid: rid("search"),
    version: FUNCTION_VERSION,
    typeReferences: {},
  },
  suggestions: {
    apiName: "suggestions",
    displayName: "Suggestions",
    description: "Completions for a prefix from the user's history and indexed titles.",
    parameters: {
      prefix: { dataType: string, required: true, description: "Text typed so far." },
      limit: { dataType: integer, required: false, description: "Maximum suggestions (1-20)." },
    },
    output: { type: "array", subType: string },
    rid: rid("suggestions"),
    version: FUNCTION_VERSION,
    typeReferences: {},
  },
  searchHistory: {
    apiName: "searchHistory",
    displayName: "Search History",
    description: "The user's recent searches, newest first, optionally since a time.",
    parameters: {
      since: { dataType: timestamp, required: false, description: "Only entries searched at or after this time." },
      limit: { dataType: integer, required: false, description: "Maximum entries (1-500)." },
    },
    output: { type: "array", subType: objectOf("SearchHistoryEntry") },
    rid: rid("searchHistory"),
    version: FUNCTION_VERSION,
    typeReferences: {},
  },
  documentsFromSource: {
    apiName: "documentsFromSource",
    displayName: "Documents From Source",
    description: "Indexed documents that reference one sibling app's object type (e.g. every hozon File).",
    parameters: {
      sourceKind: { dataType: string, required: true, description: "One of the search source kinds." },
    },
    output: { type: "array", subType: objectOf("Document") },
    rid: rid("documentsFromSource"),
    version: FUNCTION_VERSION,
    typeReferences: {},
  },
};

export interface SearchHit {
  readonly documentId: string;
  readonly title: string;
  readonly sourceKind: string;
  readonly rank: number;
  readonly score: number;
  readonly snippet?: string;
  readonly url?: string;
}

const tokenize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKC")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

// Japanese and Chinese are written without spaces, so a CJK term is counted as
// a substring; other terms must match a whole token.
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
function termCount(tokens: readonly string[], text: string, term: string): number {
  if (!CJK.test(term)) return tokens.filter((x) => x === term).length;
  const hay = text.toLowerCase().normalize("NFKC");
  let n = 0;
  for (let i = hay.indexOf(term); i !== -1; i = hay.indexOf(term, i + term.length)) n++;
  return n;
}

const clamp = (n: number | undefined, lo: number, hi: number, dflt: number) =>
  typeof n === "number" && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.trunc(n))) : dflt;

/** Weight of each signal kind for the document's index (enabled signals only). */
function signalWeights(reader: ObjectReader, indexId: unknown) {
  const weights = { lexical: 1, freshness: 0, domainAuthority: 0, semantic: 0, personal: 0 } as Record<string, number>;
  const signals = reader.list("RankingSignal").filter((s) => s.indexId === indexId && s.enabled !== false);
  for (const s of signals) weights[String(s.kind)] = typeof s.weight === "number" ? s.weight : 1;
  return weights;
}

export function search(
  reader: ObjectReader,
  args: { queryText: string; sourceKinds?: readonly string[]; limit?: number; now?: string },
): SearchHit[] {
  const terms = tokenize(args.queryText);
  if (terms.length === 0) return [];
  const limit = clamp(args.limit, 1, 100, 10);
  const kinds = new Set((args.sourceKinds ?? []).filter((k) => (SOURCE_KINDS as readonly string[]).includes(k)));
  const enabledSources = new Set(reader.list("SearchSource").filter((s) => s.enabled !== false).map((s) => s.sourceId));
  const nowMs = Date.parse(args.now ?? new Date().toISOString());
  const scored: Array<Omit<SearchHit, "rank">> = [];
  for (const d of reader.list("Document")) {
    if (d.state !== "indexed") continue;
    if (!enabledSources.has(d.sourceId)) continue;
    if (kinds.size > 0 && !kinds.has(String(d.sourceKind))) continue;
    const titleText = String(d.title ?? "");
    const bodyText = String(d.snippet ?? "");
    const titleTokens = tokenize(titleText);
    const bodyTokens = tokenize(bodyText);
    let lexical = 0;
    for (const t of terms) {
      lexical += termCount(titleTokens, titleText, t) * 2 + termCount(bodyTokens, bodyText, t);
    }
    if (lexical === 0) continue;
    const w = signalWeights(reader, d.indexId);
    const updated = Date.parse(String(d.contentUpdatedAt ?? d.indexedAt ?? ""));
    const ageDays = Number.isFinite(updated) ? Math.max(0, (nowMs - updated) / 86_400_000) : 365;
    const freshness = 1 / (1 + ageDays / 30);
    const score = Math.round((lexical * (w.lexical ?? 1) + freshness * (w.freshness ?? 0)) * 1e6) / 1e6;
    scored.push({
      documentId: String(d.documentId),
      title: String(d.title),
      sourceKind: String(d.sourceKind),
      score,
      ...(typeof d.snippet === "string" ? { snippet: d.snippet } : {}),
      ...(typeof d.url === "string" ? { url: d.url } : {}),
    });
  }
  scored.sort((a, b) => b.score - a.score || a.documentId.localeCompare(b.documentId));
  return scored.slice(0, limit).map((hit, i) => ({ ...hit, rank: i + 1 }));
}

export function suggestions(reader: ObjectReader, args: { prefix: string; limit?: number }): string[] {
  const prefix = args.prefix.trim().toLowerCase().normalize("NFKC");
  if (!prefix) return [];
  const limit = clamp(args.limit, 1, 20, 8);
  const scores = new Map<string, { score: number; display: string }>();
  const bump = (textValue: unknown, weight: number) => {
    if (typeof textValue !== "string") return;
    const key = textValue.trim().toLowerCase().normalize("NFKC");
    if (!key.startsWith(prefix) || key === prefix) return;
    const cur = scores.get(key);
    scores.set(key, { score: (cur?.score ?? 0) + weight, display: cur?.display ?? textValue.trim() });
  };
  for (const e of reader.list("SearchHistoryEntry")) bump(e.queryText, 3);
  for (const d of reader.list("Document")) if (d.state === "indexed") bump(d.title, 1);
  return [...scores.entries()]
    .sort((a, b) => b[1].score - a[1].score || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([, v]) => v.display);
}

export function searchHistory(reader: ObjectReader, args: { since?: string; limit?: number } = {}): Row[] {
  const limit = clamp(args.limit, 1, 500, 50);
  const since = args.since ? Date.parse(args.since) : Number.NEGATIVE_INFINITY;
  return reader
    .list("SearchHistoryEntry")
    .filter((e) => Date.parse(String(e.searchedAt)) >= since)
    .sort((a, b) => String(b.searchedAt).localeCompare(String(a.searchedAt)) || String(a.entryId).localeCompare(String(b.entryId)))
    .slice(0, limit);
}

export function documentsFromSource(reader: ObjectReader, args: { sourceKind: string }): Row[] {
  return reader
    .list("Document")
    .filter((d) => d.sourceKind === args.sourceKind && d.state !== "removed")
    .sort((a, b) => String(a.documentId).localeCompare(String(b.documentId)));
}
