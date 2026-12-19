// User ontology for Kensaku (search): only user data lives here.
// Repository-management types live in repo-meta.spec.mts (namespace "repometa.").
import {
  bool,
  choice,
  dbl,
  id,
  int,
  str,
  ts,
  type ActionSpec,
  type ExternalObjectRef,
  type LinkSpec,
  type ObjectSpec,
  type OntologySpec,
} from "./oac-spec.mts";

export const SOURCE_KINDS = ["web", "local", "otegamiMessage", "hozonFile", "memoNote", "renrakusakiPerson"] as const;
export const DOCUMENT_STATES = ["pending", "indexed", "stale", "removed"] as const;
export const INDEX_KINDS = ["lexical", "vector", "hybrid"] as const;
export const INDEX_STATES = ["building", "ready", "degraded", "retired"] as const;
export const SIGNAL_KINDS = ["lexical", "semantic", "freshness", "domainAuthority", "personal"] as const;
export const QUERY_SCOPES = ["all", "web", "apps", "local"] as const;
export const QUERY_STATES = ["submitted", "completed", "failed"] as const;
export const SEARCH_PATH_CLASSES = ["ivf", "ivfPq", "deprecated", "compatOnly"] as const;
export const VECTOR_STORE_STATES = ["provisioning", "ready", "reindexing", "retired"] as const;

const createdAt = ts({ description: "When the record was created (UTC)." });
const updatedAt = ts({ description: "When the record last changed (UTC)." });
const text = (maxLength: number, required = false) => str({ maxLength, required });

export const objects: readonly ObjectSpec[] = [
  {
    apiName: "SearchQuery",
    displayName: "Query",
    pluralDisplayName: "Queries",
    description: "One search the user ran: the text, the scope and the sources it covered.",
    primaryKey: "queryId",
    title: "queryText",
    properties: {
      queryId: id(),
      queryText: text(512, true),
      scope: choice(QUERY_SCOPES, { required: true }),
      sourceKinds: str({ maxLength: 256, description: "Comma-separated SOURCE_KINDS the query searched." }),
      language: str({ maxLength: 16, pattern: "^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$" }),
      pageSize: int({ min: 1, max: 100 }),
      state: choice(QUERY_STATES),
      resultCount: int({ min: 0 }),
      submittedAt: ts(),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "Document",
    displayName: "Document",
    pluralDisplayName: "Documents",
    description: "An indexed item: a web page or an object from a sibling Awai app referenced through its source.",
    primaryKey: "documentId",
    title: "title",
    properties: {
      documentId: id(),
      indexId: id("Index the document belongs to."),
      sourceId: id("Search source the document came from."),
      sourceKind: choice(SOURCE_KINDS, { required: true }),
      sourceObjectPrimaryKey: str({ maxLength: 128, description: "Primary key of the referenced object in the source app." }),
      sourceMessageId: str({ maxLength: 128, description: "otegami Message primary key when sourceKind=otegamiMessage." }),
      sourceFileId: str({ maxLength: 128, description: "hozon File primary key when sourceKind=hozonFile." }),
      sourceNoteId: str({ maxLength: 128, description: "memo Note primary key when sourceKind=memoNote." }),
      sourcePersonId: str({ maxLength: 128, description: "renrakusaki Person primary key when sourceKind=renrakusakiPerson." }),
      title: text(512, true),
      url: str({ maxLength: 2048, pattern: "^(https://|awai://)[^\\s]+$" }),
      snippet: text(2048),
      contentHash: str({ maxLength: 71, pattern: "^sha256:[0-9a-f]{64}$" }),
      language: str({ maxLength: 16 }),
      mimeType: str({ maxLength: 128 }),
      state: choice(DOCUMENT_STATES),
      contentUpdatedAt: ts(),
      indexedAt: ts(),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "SearchIndex",
    displayName: "Index",
    pluralDisplayName: "Indexes",
    description: "A searchable index of documents (lexical, vector or hybrid).",
    primaryKey: "indexId",
    title: "name",
    properties: {
      indexId: id(),
      name: text(128, true),
      kind: choice(INDEX_KINDS, { required: true }),
      vectorStoreId: str({ maxLength: 128 }),
      state: choice(INDEX_STATES),
      documentCount: int({ min: 0 }),
      lastBuiltAt: ts(),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "RankingSignal",
    displayName: "Ranking Signal",
    pluralDisplayName: "Ranking Signals",
    description: "A weighted signal that contributes to result ranking for one index.",
    primaryKey: "signalId",
    title: "name",
    properties: {
      signalId: id(),
      indexId: id(),
      name: text(128, true),
      kind: choice(SIGNAL_KINDS, { required: true }),
      weight: dbl({ min: 0, max: 10 }),
      enabled: bool(),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "ResultPage",
    displayName: "Result Page",
    pluralDisplayName: "Result Pages",
    description: "One page of results returned for a query.",
    primaryKey: "resultPageId",
    title: "resultPageId",
    properties: {
      resultPageId: id(),
      queryId: id(),
      pageNumber: int({ min: 1 }),
      pageSize: int({ min: 1, max: 100 }),
      totalResults: int({ min: 0 }),
      hasNextPage: bool(),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "SearchResult",
    displayName: "Result",
    pluralDisplayName: "Results",
    description: "A document shown at a rank on a result page, with its score and snippet.",
    primaryKey: "resultId",
    title: "resultId",
    properties: {
      resultId: id(),
      resultPageId: id(),
      queryId: id(),
      documentId: id(),
      rank: int({ min: 1 }),
      score: dbl({ min: 0 }),
      snippet: text(2048),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "SearchHistory",
    displayName: "Search History",
    pluralDisplayName: "Search Histories",
    description: "The user's search history settings: paused or not, retention and the last clear.",
    primaryKey: "historyId",
    title: "historyId",
    properties: {
      historyId: id(),
      paused: bool(),
      retentionDays: int({ min: 0, max: 3650, description: "0 keeps history until cleared." }),
      clearedBefore: ts({ description: "Entries searched before this time were deleted by clear-history." }),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "SearchHistoryEntry",
    displayName: "Search History Entry",
    pluralDisplayName: "Search History Entries",
    description: "One query recorded in the search history.",
    primaryKey: "entryId",
    title: "queryText",
    properties: {
      entryId: id(),
      historyId: id(),
      queryId: id(),
      queryText: text(512, true),
      scope: choice(QUERY_SCOPES),
      resultCount: int({ min: 0 }),
      searchedAt: ts({ required: true }),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "SearchSource",
    displayName: "Search Source",
    pluralDisplayName: "Search Sources",
    description: "A place Kensaku searches: the web, or a sibling Awai app's object type referenced by api name.",
    primaryKey: "sourceId",
    title: "displayName",
    properties: {
      sourceId: id(),
      displayName: text(128, true),
      sourceKind: choice(SOURCE_KINDS, { required: true }),
      sourceRepo: str({ maxLength: 128, pattern: "^network-awai/[a-z0-9-]+$" }),
      sourceOntologyRid: str({ maxLength: 256 }),
      sourceObjectTypeApiName: str({ maxLength: 128 }),
      enabled: bool(),
      lastSyncedAt: ts(),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "VectorStore",
    displayName: "Vector Store",
    pluralDisplayName: "Vector Stores",
    description: "A vector store (RisingWave IVF / IVF+PQ) that backs semantic indexes.",
    primaryKey: "entityId",
    title: "storeName",
    properties: {
      entityId: id(),
      storeName: text(128, true),
      searchPathId: str({ maxLength: 128 }),
      dimensionCount: int({ min: 1, max: 8192 }),
      documentCount: int({ min: 0 }),
      state: choice(VECTOR_STORE_STATES),
      lastIndexedAt: ts(),
      createdAt,
      updatedAt,
    },
  },
  {
    apiName: "SearchPath",
    displayName: "Search Path",
    pluralDisplayName: "Search Paths",
    description: "A declarative route the search engine uses to resolve a query to a backend.",
    primaryKey: "entityId",
    title: "pathExpression",
    properties: {
      entityId: id(),
      pathExpression: text(512, true),
      pathClass: choice(SEARCH_PATH_CLASSES, { required: true }),
      isActive: bool(),
      lastModified: ts(),
      createdAt,
      updatedAt,
    },
  },
];

const ext = (
  apiName: string,
  displayName: string,
  primaryKey: string,
  title: string,
  repo: string,
  ontologyRid: string,
): ExternalObjectRef => ({
  apiName,
  displayName,
  pluralDisplayName: `${displayName}s`,
  primaryKey,
  title,
  repo,
  ontologyRid,
  properties: { [primaryKey]: "string", [title]: "string" },
});

/** Sibling app object types, used by reference only (never copied). */
export const externals: readonly ExternalObjectRef[] = [
  ext("Message", "Message", "messageId", "subject", "network-awai/app-otegami", "ri.ontology.itonami.ontology.app-otegami"),
  ext("File", "File", "fileId", "name", "network-awai/app-hozon", "ri.ontology.main.ontology.network-awai-app-hozon-v1"),
  ext("Note", "Note", "noteId", "title", "network-awai/app-memo", "ri.ontology.main.ontology.network-awai-app-memo-v1"),
  ext("Person", "Person", "personId", "displayName", "network-awai/app-renrakusaki", "ri.ontology.main.ontology.network-awai-app-renrakusaki-v1"),
];

const link = (apiName: string, one: string, oneToManyName: string, many: string, manyToOneName: string, foreignKey: string): LinkSpec => ({
  apiName,
  one,
  oneToManyName,
  many,
  manyToOneName,
  foreignKey,
});

export const links: readonly LinkSpec[] = [
  link("searchIndexContainsDocument", "SearchIndex", "documents", "Document", "searchIndex", "indexId"),
  link("searchIndexHasRankingSignal", "SearchIndex", "rankingSignals", "RankingSignal", "searchIndex", "indexId"),
  link("vectorStoreBacksSearchIndex", "VectorStore", "searchIndexes", "SearchIndex", "vectorStore", "vectorStoreId"),
  link("searchPathRoutesVectorStore", "SearchPath", "vectorStores", "VectorStore", "searchPath", "searchPathId"),
  link("searchQueryHasResultPage", "SearchQuery", "resultPages", "ResultPage", "searchQuery", "queryId"),
  link("resultPageHasResult", "ResultPage", "results", "SearchResult", "resultPage", "resultPageId"),
  link("documentAppearsAsResult", "Document", "results", "SearchResult", "document", "documentId"),
  link("searchQueryRecordedInHistory", "SearchQuery", "historyEntries", "SearchHistoryEntry", "searchQuery", "queryId"),
  link("searchHistoryHasEntry", "SearchHistory", "entries", "SearchHistoryEntry", "searchHistory", "historyId"),
  link("searchSourceProvidesDocument", "SearchSource", "documents", "Document", "searchSource", "sourceId"),
  link("messageIndexedAsDocument", "Message", "kensakuDocuments", "Document", "sourceMessage", "sourceMessageId"),
  link("fileIndexedAsDocument", "File", "kensakuDocuments", "Document", "sourceFile", "sourceFileId"),
  link("noteIndexedAsDocument", "Note", "kensakuDocuments", "Document", "sourceNote", "sourceNoteId"),
  link("personIndexedAsDocument", "Person", "kensakuDocuments", "Document", "sourcePerson", "sourcePersonId"),
];

const SOURCE_FK: Record<string, string> = {
  otegamiMessage: "sourceMessageId",
  hozonFile: "sourceFileId",
  memoNote: "sourceNoteId",
  renrakusakiPerson: "sourcePersonId",
};

const LOCAL_ONLY = { reversible: true, impactScope: "self", externalTransmission: false, personalData: false } as const;

function validateDocumentSource(p: Readonly<Record<string, unknown>>, ctx: Parameters<NonNullable<ActionSpec["validate"]>>[1]) {
  const source = ctx.get("SearchSource", String(p.sourceId));
  if (!source) return `SearchSource not found: ${String(p.sourceId)}`;
  if (source.enabled === false) return "SearchSource is disabled";
  if (source.sourceKind !== p.sourceKind) return "sourceKind must match the SearchSource";
  const index = ctx.get("SearchIndex", String(p.indexId));
  if (!index) return `SearchIndex not found: ${String(p.indexId)}`;
  if (index.state === "retired") return "Cannot index into a retired SearchIndex";
  const fk = SOURCE_FK[String(p.sourceKind)];
  for (const key of Object.values(SOURCE_FK)) {
    if (key !== fk && p[key] !== undefined) return `${key} is only allowed for its own sourceKind`;
  }
  if (fk && typeof p[fk] !== "string") return `${fk} is required for sourceKind=${String(p.sourceKind)}`;
  if (p.sourceKind === "web" && typeof p.url !== "string") return "url is required for web documents";
  return undefined;
}

const documentParams = [
  "indexId",
  "sourceId",
  "sourceKind",
  "sourceObjectPrimaryKey",
  "sourceMessageId",
  "sourceFileId",
  "sourceNoteId",
  "sourcePersonId",
  "title",
  "url",
  "snippet",
  "contentHash",
  "language",
  "mimeType",
  "contentUpdatedAt",
] as const;

export const actions: readonly ActionSpec[] = [
  {
    apiName: "index-document",
    kind: "create",
    objectType: "Document",
    displayName: "Index Document",
    description: "Adds a web page or a sibling-app object (by reference) to an index.",
    params: documentParams,
    requiredParams: ["indexId", "sourceId", "sourceKind", "title"],
    consent: (p) => ({ ...LOCAL_ONLY, personalData: p.sourceKind !== "web" }),
    validate: validateDocumentSource,
  },
  {
    apiName: "update-document",
    kind: "modify",
    objectType: "Document",
    displayName: "Update Document",
    description: "Refreshes an indexed document's title, snippet or content hash; marks it stale or indexed.",
    params: ["title", "snippet", "contentHash", "contentUpdatedAt", "state"],
    validate: (p, ctx) => {
      const doc = ctx.get("Document", String(p.documentId));
      if (doc?.state === "removed") return "A removed document cannot be updated";
      if (p.state === "removed") return "Use remove-document to remove a document";
      return undefined;
    },
  },
  {
    apiName: "remove-document",
    kind: "delete",
    objectType: "Document",
    displayName: "Remove Document",
    description: "Removes a document from its index and drops its results.",
  },
  {
    apiName: "run-query",
    kind: "create",
    objectType: "SearchQuery",
    displayName: "Run Query",
    description: "Runs a search and records the result page and, unless paused, a history entry.",
    params: ["queryText", "scope", "sourceKinds", "language", "pageSize"],
    requiredParams: ["queryText", "scope"],
    // Web scope sends the query text to the web backend: external transmission.
    consent: (p) => ({
      reversible: true,
      impactScope: p.scope === "web" || p.scope === "all" ? "external" : "self",
      externalTransmission: p.scope === "web" || p.scope === "all",
      personalData: false,
    }),
    validate: (p) => {
      if (typeof p.sourceKinds === "string" && p.sourceKinds.length > 0) {
        for (const kind of p.sourceKinds.split(",")) {
          if (!(SOURCE_KINDS as readonly string[]).includes(kind)) return `Unknown source kind: ${kind}`;
        }
      }
      return undefined;
    },
  },
  {
    apiName: "delete-search-query",
    kind: "delete",
    objectType: "SearchQuery",
    displayName: "Delete Query",
    description: "Deletes a query with its result pages, results and history entries.",
  },
  {
    apiName: "create-search-history",
    kind: "create",
    objectType: "SearchHistory",
    displayName: "Create Search History",
    description: "Creates the user's search history settings.",
    params: ["paused", "retentionDays"],
    requiredParams: ["paused"],
  },
  {
    apiName: "update-search-history",
    kind: "modify",
    objectType: "SearchHistory",
    displayName: "Pause or Resume History",
    description: "Pauses or resumes history and sets the retention.",
    params: ["paused", "retentionDays"],
  },
  {
    apiName: "clear-history",
    kind: "modify",
    objectType: "SearchHistory",
    displayName: "Clear History",
    description: "Deletes every history entry searched before clearedBefore.",
    params: ["clearedBefore"],
    requiredParams: ["clearedBefore"],
    validate: (p, ctx) => (Date.parse(String(p.clearedBefore)) > Date.parse(ctx.now) + 60_000 ? "clearedBefore is in the future" : undefined),
  },
  {
    apiName: "delete-history-entry",
    kind: "delete",
    objectType: "SearchHistoryEntry",
    displayName: "Delete History Entry",
    description: "Deletes one query from the search history.",
  },
  {
    apiName: "create-search-index",
    kind: "create",
    objectType: "SearchIndex",
    displayName: "Create Index",
    description: "Creates an index; vector and hybrid indexes need a ready vector store.",
    params: ["name", "kind", "vectorStoreId"],
    requiredParams: ["name", "kind"],
    validate: (p, ctx) => {
      if (p.kind === "lexical") return p.vectorStoreId === undefined ? undefined : "A lexical index has no vector store";
      const store = ctx.get("VectorStore", String(p.vectorStoreId));
      if (!store) return "vector and hybrid indexes need an existing vectorStoreId";
      if (store.state === "retired") return "Cannot back an index with a retired VectorStore";
      return undefined;
    },
  },
  {
    apiName: "update-search-index",
    kind: "modify",
    objectType: "SearchIndex",
    displayName: "Update Index",
    description: "Renames an index or changes its state (building, ready, degraded).",
    params: ["name", "state", "lastBuiltAt"],
    validate: (p, ctx) => {
      if (p.state === "retired") return "Use delete-search-index to retire an index";
      return ctx.get("SearchIndex", String(p.indexId))?.state === "retired" ? "A retired index cannot change" : undefined;
    },
  },
  {
    apiName: "delete-search-index",
    kind: "delete",
    objectType: "SearchIndex",
    displayName: "Delete Index",
    description: "Deletes an empty index.",
    validate: (p, ctx) =>
      ctx.list("Document").some((d) => d.indexId === p.indexId) ? "Remove the index's documents first" : undefined,
  },
  {
    apiName: "create-ranking-signal",
    kind: "create",
    objectType: "RankingSignal",
    displayName: "Add Ranking Signal",
    description: "Adds a weighted ranking signal to an index.",
    params: ["indexId", "name", "kind", "weight", "enabled"],
    requiredParams: ["indexId", "name", "kind", "weight"],
    validate: (p, ctx) => {
      if (!ctx.get("SearchIndex", String(p.indexId))) return `SearchIndex not found: ${String(p.indexId)}`;
      return ctx.list("RankingSignal").some((s) => s.indexId === p.indexId && s.kind === p.kind)
        ? `The index already has a ${String(p.kind)} signal`
        : undefined;
    },
  },
  {
    apiName: "update-ranking-signal",
    kind: "modify",
    objectType: "RankingSignal",
    displayName: "Tune Ranking Signal",
    description: "Changes a signal's weight or turns it on or off.",
    params: ["weight", "enabled"],
  },
  {
    apiName: "delete-ranking-signal",
    kind: "delete",
    objectType: "RankingSignal",
    displayName: "Remove Ranking Signal",
    description: "Removes a ranking signal.",
  },
  {
    apiName: "register-search-source",
    kind: "create",
    objectType: "SearchSource",
    displayName: "Add Search Source",
    description: "Adds the web or a sibling app's object type as a search source.",
    params: ["displayName", "sourceKind", "sourceRepo", "sourceOntologyRid", "sourceObjectTypeApiName", "enabled"],
    requiredParams: ["displayName", "sourceKind"],
    consent: (p) => ({ ...LOCAL_ONLY, personalData: p.sourceKind !== "web" && p.sourceKind !== "local" }),
    validate: (p) => {
      const expected = SOURCE_KIND_REFS[String(p.sourceKind)];
      if (!expected) return p.sourceObjectTypeApiName === undefined ? undefined : "web and local sources reference no object type";
      if (p.sourceObjectTypeApiName !== expected.apiName) return `sourceObjectTypeApiName must be ${expected.apiName}`;
      if (p.sourceRepo !== expected.repo) return `sourceRepo must be ${expected.repo}`;
      return undefined;
    },
  },
  {
    apiName: "update-search-source",
    kind: "modify",
    objectType: "SearchSource",
    displayName: "Update Search Source",
    description: "Renames, enables or disables a source, or records a sync.",
    params: ["displayName", "enabled", "lastSyncedAt"],
  },
  {
    apiName: "remove-search-source",
    kind: "delete",
    objectType: "SearchSource",
    displayName: "Remove Search Source",
    description: "Removes a source and the documents indexed from it.",
  },
  {
    apiName: "create-vector-store",
    kind: "create",
    objectType: "VectorStore",
    displayName: "Create Vector Store",
    description: "Registers a vector store.",
    params: ["storeName", "searchPathId", "dimensionCount"],
    requiredParams: ["storeName", "dimensionCount"],
    validate: (p, ctx) => {
      if (p.searchPathId === undefined) return undefined;
      const path = ctx.get("SearchPath", String(p.searchPathId));
      if (!path) return `SearchPath not found: ${String(p.searchPathId)}`;
      return path.pathClass === "deprecated" ? "A deprecated SearchPath cannot route a new vector store" : undefined;
    },
  },
  {
    apiName: "reindex-vector-store",
    kind: "modify",
    objectType: "VectorStore",
    displayName: "Reindex Vector Store",
    description: "Marks a vector store as reindexing or ready and records the document count.",
    params: ["state", "documentCount", "lastIndexedAt"],
    requiredParams: ["state"],
    validate: (p) => (p.state === "retired" ? "Use delete-vector-store to retire a store" : undefined),
  },
  {
    apiName: "delete-vector-store",
    kind: "delete",
    objectType: "VectorStore",
    displayName: "Delete Vector Store",
    description: "Deletes a vector store no index uses.",
    validate: (p, ctx) =>
      ctx.list("SearchIndex").some((i) => i.vectorStoreId === p.entityId) ? "An index still uses this vector store" : undefined,
  },
  {
    apiName: "define-search-path",
    kind: "create",
    objectType: "SearchPath",
    displayName: "Define Search Path",
    description: "Defines a search path. Deprecated (LanceDB / Tonbo) paths are refused.",
    params: ["pathExpression", "pathClass", "isActive", "lastModified"],
    requiredParams: ["pathExpression", "pathClass"],
    validate: (p) => (p.pathClass === "deprecated" ? "Deprecated search paths (LanceDB / Tonbo) are not admitted" : undefined),
  },
  {
    apiName: "update-search-path",
    kind: "modify",
    objectType: "SearchPath",
    displayName: "Activate or Deactivate Search Path",
    description: "Turns a search path on or off or edits its expression.",
    params: ["pathExpression", "isActive", "lastModified"],
    validate: (p, ctx) =>
      p.isActive === true && ctx.get("SearchPath", String(p.entityId))?.pathClass === "compatOnly"
        ? "A compat-only search path cannot be activated as primary"
        : undefined,
  },
  {
    apiName: "delete-search-path",
    kind: "delete",
    objectType: "SearchPath",
    displayName: "Delete Search Path",
    description: "Deletes a search path no vector store uses.",
    validate: (p, ctx) =>
      ctx.list("VectorStore").some((v) => v.searchPathId === p.entityId) ? "A vector store still uses this path" : undefined,
  },
];

/** sourceKind -> referenced sibling object type. */
export const SOURCE_KIND_REFS: Readonly<Record<string, ExternalObjectRef>> = {
  otegamiMessage: externals[0]!,
  hozonFile: externals[1]!,
  memoNote: externals[2]!,
  renrakusakiPerson: externals[3]!,
};

export const userOntologySpec: OntologySpec = { objects, externals, links, actions };
