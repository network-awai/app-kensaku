// Synthetic, PII-free fixtures. Every id, title and url below is made up;
// sibling-app objects are referenced only by opaque primary keys.
import type { ConsentGrant } from "./consent.mts";
import type { OntologyRuntime, Row } from "./runtime.mts";

export const FIXED_NOW = "2026-12-16T00:00:00.000Z";
export const fixedClock = () => FIXED_NOW;

export const webConsent: ConsentGrant = {
  scope: "explicit",
  purpose: "synthetic web search fixture",
  grantedAt: "2026-12-15T23:50:00.000Z",
};

export interface Step {
  readonly action: string;
  readonly params: Row;
  readonly consent?: ConsentGrant;
}

export const seedSteps: readonly Step[] = [
  { action: "define-search-path", params: { entityId: "path-ivfpq", pathExpression: "risingwave:vertex_wet_chunk_pq/ivf", pathClass: "ivfPq", isActive: true } },
  { action: "define-search-path", params: { entityId: "path-compat", pathExpression: "cypher:Page/LINKS_TO", pathClass: "compatOnly", isActive: false } },
  { action: "create-vector-store", params: { entityId: "vs-main", storeName: "synthetic-768", searchPathId: "path-ivfpq", dimensionCount: 768 } },
  { action: "create-search-index", params: { indexId: "idx-main", name: "Main", kind: "hybrid", vectorStoreId: "vs-main" } },
  { action: "create-search-index", params: { indexId: "idx-empty", name: "Empty", kind: "lexical" } },
  { action: "create-ranking-signal", params: { signalId: "sig-lex", indexId: "idx-main", name: "Lexical", kind: "lexical", weight: 1, enabled: true } },
  { action: "create-ranking-signal", params: { signalId: "sig-fresh", indexId: "idx-main", name: "Freshness", kind: "freshness", weight: 0.5, enabled: true } },
  { action: "register-search-source", params: { sourceId: "src-web", displayName: "Web", sourceKind: "web", enabled: true } },
  {
    action: "register-search-source",
    params: { sourceId: "src-mail", displayName: "Mail", sourceKind: "otegamiMessage", sourceRepo: "network-awai/app-otegami", sourceObjectTypeApiName: "Message", enabled: true },
  },
  {
    action: "register-search-source",
    params: { sourceId: "src-files", displayName: "Files", sourceKind: "hozonFile", sourceRepo: "network-awai/app-hozon", sourceObjectTypeApiName: "File", enabled: true },
  },
  {
    action: "register-search-source",
    params: { sourceId: "src-notes", displayName: "Notes", sourceKind: "memoNote", sourceRepo: "network-awai/app-memo", sourceObjectTypeApiName: "Note", enabled: true },
  },
  {
    action: "register-search-source",
    params: { sourceId: "src-people", displayName: "People", sourceKind: "renrakusakiPerson", sourceRepo: "network-awai/app-renrakusaki", sourceObjectTypeApiName: "Person", enabled: true },
  },
  { action: "create-search-history", params: { historyId: "hist-1", paused: false, retentionDays: 0 } },
  {
    action: "index-document",
    params: {
      documentId: "doc-web-1",
      indexId: "idx-main",
      sourceId: "src-web",
      sourceKind: "web",
      title: "Ontology basics",
      url: "https://example.org/ontology-basics",
      snippet: "An ontology names object types, links and actions.",
      contentUpdatedAt: "2026-12-10T00:00:00.000Z",
    },
  },
  {
    action: "index-document",
    params: {
      documentId: "doc-web-2",
      indexId: "idx-main",
      sourceId: "src-web",
      sourceKind: "web",
      title: "Gardening calendar",
      url: "https://example.org/gardening",
      snippet: "When to plant tomatoes and herbs.",
      contentUpdatedAt: "2025-12-10T00:00:00.000Z",
    },
  },
  {
    action: "index-document",
    params: {
      documentId: "doc-mail-1",
      indexId: "idx-main",
      sourceId: "src-mail",
      sourceKind: "otegamiMessage",
      sourceMessageId: "msg-0001",
      sourceObjectPrimaryKey: "msg-0001",
      title: "Ontology review notes",
      snippet: "Synthetic message about the ontology review.",
    },
  },
  {
    action: "index-document",
    params: {
      documentId: "doc-file-1",
      indexId: "idx-main",
      sourceId: "src-files",
      sourceKind: "hozonFile",
      sourceFileId: "file-0001",
      title: "Ontology diagram.pdf",
      mimeType: "application/pdf",
    },
  },
  {
    action: "index-document",
    params: { documentId: "doc-note-1", indexId: "idx-main", sourceId: "src-notes", sourceKind: "memoNote", sourceNoteId: "note-0001", title: "Shopping list" },
  },
  {
    action: "index-document",
    params: { documentId: "doc-person-1", indexId: "idx-main", sourceId: "src-people", sourceKind: "renrakusakiPerson", sourcePersonId: "person-0001", title: "Example Person A" },
  },
  { action: "run-query", params: { queryId: "q-1", queryText: "ontology", scope: "apps", pageSize: 10 } },
];

export function seed(runtime: OntologyRuntime): void {
  for (const step of seedSteps) {
    const result = runtime.run(step.action, step.params, step.consent ? { consent: step.consent } : {});
    if (!result.ok) throw new Error(`seed step ${step.action} failed: ${result.reason}`);
  }
}

export interface ActionCase {
  readonly action: string;
  readonly valid: Step;
  readonly invalid: Step & { readonly reason: RegExp };
}

const s = (action: string, params: Row, consent?: ConsentGrant): Step => ({ action, params, ...(consent ? { consent } : {}) });
const bad = (action: string, params: Row, reason: RegExp, consent?: ConsentGrant) => ({ ...s(action, params, consent), reason });

/** One valid and one rejected payload for every user action (run on a seeded runtime). */
export const actionCases: readonly ActionCase[] = [
  {
    action: "index-document",
    valid: s("index-document", { documentId: "doc-web-3", indexId: "idx-main", sourceId: "src-web", sourceKind: "web", title: "New page", url: "https://example.org/new" }),
    invalid: bad("index-document", { documentId: "doc-file-2", indexId: "idx-main", sourceId: "src-files", sourceKind: "hozonFile", title: "No file ref" }, /sourceFileId is required/),
  },
  {
    action: "update-document",
    valid: s("update-document", { documentId: "doc-web-1", snippet: "Updated synthetic snippet.", state: "stale" }),
    invalid: bad("update-document", { documentId: "doc-web-1", state: "removed" }, /Use remove-document/),
  },
  {
    action: "remove-document",
    valid: s("remove-document", { documentId: "doc-mail-1" }),
    invalid: bad("remove-document", { documentId: "doc-missing" }, /not found/),
  },
  {
    action: "run-query",
    valid: s("run-query", { queryId: "q-web", queryText: "ontology", scope: "web" }, webConsent),
    invalid: bad("run-query", { queryId: "q-web-noconsent", queryText: "ontology", scope: "web" }, /KOTOBA-164/),
  },
  {
    action: "delete-search-query",
    valid: s("delete-search-query", { queryId: "q-1" }),
    invalid: bad("delete-search-query", { queryId: "q-missing" }, /not found/),
  },
  {
    action: "create-search-history",
    valid: s("create-search-history", { historyId: "hist-2", paused: true }),
    invalid: bad("create-search-history", { historyId: "hist-3", paused: false, retentionDays: -1 }, />= 0/),
  },
  {
    action: "update-search-history",
    valid: s("update-search-history", { historyId: "hist-1", paused: true }),
    invalid: bad("update-search-history", { historyId: "hist-1" }, /changes nothing/),
  },
  {
    action: "clear-history",
    valid: s("clear-history", { historyId: "hist-1", clearedBefore: FIXED_NOW.replace("00:00:00", "00:00:30") }),
    invalid: bad("clear-history", { historyId: "hist-1", clearedBefore: "2027-01-01T00:00:00.000Z" }, /in the future/),
  },
  {
    action: "delete-history-entry",
    valid: s("delete-history-entry", { entryId: "q-1:h" }),
    invalid: bad("delete-history-entry", { entryId: "q-1:h", queryText: "x" }, /Unexpected parameter/),
  },
  {
    action: "create-search-index",
    valid: s("create-search-index", { indexId: "idx-lex", name: "Lexical only", kind: "lexical" }),
    invalid: bad("create-search-index", { indexId: "idx-vec", name: "Vector", kind: "vector" }, /need an existing vectorStoreId/),
  },
  {
    action: "update-search-index",
    valid: s("update-search-index", { indexId: "idx-main", state: "degraded" }),
    invalid: bad("update-search-index", { indexId: "idx-main", state: "retired" }, /Use delete-search-index/),
  },
  {
    action: "delete-search-index",
    valid: s("delete-search-index", { indexId: "idx-empty" }),
    invalid: bad("delete-search-index", { indexId: "idx-main" }, /Remove the index's documents first/),
  },
  {
    action: "create-ranking-signal",
    valid: s("create-ranking-signal", { signalId: "sig-auth", indexId: "idx-main", name: "Authority", kind: "domainAuthority", weight: 0.2 }),
    invalid: bad("create-ranking-signal", { signalId: "sig-lex-2", indexId: "idx-main", name: "Lexical 2", kind: "lexical", weight: 1 }, /already has a lexical signal/),
  },
  {
    action: "update-ranking-signal",
    valid: s("update-ranking-signal", { signalId: "sig-fresh", weight: 2 }),
    invalid: bad("update-ranking-signal", { signalId: "sig-fresh", weight: 11 }, /<= 10/),
  },
  {
    action: "delete-ranking-signal",
    valid: s("delete-ranking-signal", { signalId: "sig-fresh" }),
    invalid: bad("delete-ranking-signal", { signalId: "" }, /primary key/),
  },
  {
    action: "register-search-source",
    valid: s("register-search-source", { sourceId: "src-local", displayName: "This device", sourceKind: "local", enabled: true }),
    invalid: bad(
      "register-search-source",
      { sourceId: "src-wrong", displayName: "Wrong", sourceKind: "hozonFile", sourceRepo: "network-awai/app-hozon", sourceObjectTypeApiName: "Note" },
      /must be File/,
    ),
  },
  {
    action: "update-search-source",
    valid: s("update-search-source", { sourceId: "src-notes", enabled: false }),
    invalid: bad("update-search-source", { sourceId: "src-notes", sourceKind: "web" }, /Unexpected parameter/),
  },
  {
    action: "remove-search-source",
    valid: s("remove-search-source", { sourceId: "src-people" }),
    invalid: bad("remove-search-source", { sourceId: "src-nobody" }, /not found/),
  },
  {
    action: "create-vector-store",
    valid: s("create-vector-store", { entityId: "vs-2", storeName: "synthetic-1024", dimensionCount: 1024 }),
    invalid: bad("create-vector-store", { entityId: "vs-3", storeName: "too big", dimensionCount: 9000 }, /<= 8192/),
  },
  {
    action: "reindex-vector-store",
    valid: s("reindex-vector-store", { entityId: "vs-main", state: "reindexing", documentCount: 6 }),
    invalid: bad("reindex-vector-store", { entityId: "vs-main", state: "retired" }, /Use delete-vector-store/),
  },
  {
    action: "delete-vector-store",
    valid: s("delete-vector-store", { entityId: "vs-unused" }),
    invalid: bad("delete-vector-store", { entityId: "vs-main" }, /still uses this vector store/),
  },
  {
    action: "define-search-path",
    valid: s("define-search-path", { entityId: "path-ivf", pathExpression: "risingwave:vertex_vector_embedding_768/ivf", pathClass: "ivf" }),
    invalid: bad("define-search-path", { entityId: "path-lancedb", pathExpression: "lancedb:crawler_pages", pathClass: "deprecated" }, /not admitted/),
  },
  {
    action: "update-search-path",
    valid: s("update-search-path", { entityId: "path-ivfpq", isActive: false }),
    invalid: bad("update-search-path", { entityId: "path-compat", isActive: true }, /compat-only/),
  },
  {
    action: "delete-search-path",
    valid: s("delete-search-path", { entityId: "path-compat" }),
    invalid: bad("delete-search-path", { entityId: "path-ivfpq" }, /still uses this path/),
  },
];

/** Extra setup some valid cases need beyond the shared seed. */
export const caseSetup: Readonly<Record<string, readonly Step[]>> = {
  "delete-vector-store": [s("create-vector-store", { entityId: "vs-unused", storeName: "unused", dimensionCount: 8 })],
};

export interface MetaCase {
  readonly action: string;
  readonly setup: readonly Step[];
  readonly valid: Step;
  readonly invalid: Step & { readonly reason: RegExp };
}

const artifact = s("publish-wasm-artifact", { entityId: "wasm-1", artifactName: "search_path.wasm", searchPathId: "path-ivfpq", byteSize: 4096, isPublished: false });
const approval = s("approve-publication", { entityId: "pub-1", publicationId: "pub-1", wasmArtifactId: "wasm-1", publishedBy: "bot-kensaku", isApproved: true });

export const metaCases: readonly MetaCase[] = [
  {
    action: "publish-wasm-artifact",
    setup: [],
    valid: artifact,
    invalid: bad("publish-wasm-artifact", { entityId: "wasm-2", artifactName: "x.wasm", byteSize: 1, isPublished: true }, /only after its PublicationRecord/),
  },
  {
    action: "approve-publication",
    setup: [artifact],
    valid: approval,
    invalid: bad("approve-publication", { entityId: "pub-2", publicationId: "pub-2", wasmArtifactId: "wasm-missing" }, /WasmArtifact not found/),
  },
  {
    action: "deploy-mcp-component",
    setup: [artifact, approval],
    valid: s("deploy-mcp-component", { entityId: "mcp-1", componentName: "search-mcp-component", wasmArtifactId: "wasm-1", isDeployed: true }),
    invalid: bad("deploy-mcp-component", { entityId: "mcp-2", componentName: "other", wasmArtifactId: "wasm-unapproved" }, /no approved PublicationRecord/),
  },
  {
    action: "complete-migration",
    setup: [],
    valid: s("complete-migration", { entityId: "mig-1", migrationId: "mig-1", vectorStoreId: "vs-main", sourceVersion: "1", targetVersion: "2", isCompleted: true }),
    invalid: bad("complete-migration", { entityId: "mig-2", migrationId: "mig-2", sourceVersion: "2", targetVersion: "2" }, /must differ/),
  },
];
