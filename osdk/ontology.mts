import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objSearchQuery = defineObject({
  apiName: "SearchQuery",
  displayName: "Search Query",
  pluralDisplayName: "Search Querys",
  description: "A user-initiated search query with its text, filters, and execution metadata.",
  primaryKeyPropertyApiName: "queryId",
  titlePropertyApiName: "queryId",
  implementsInterfaces: interfaceMapping,
  properties: {
    queryId: str(),
    queryText: str(),
    filterExpression: str(),
    resultCount: int(),
    executionTimeMs: dbl(),
    isCached: bool(),
    historyId: str(),
    pathId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objDocument = defineObject({
  apiName: "Document",
  displayName: "Document",
  pluralDisplayName: "Documents",
  description: "An indexed document or artifact available for retrieval through the search system.",
  primaryKeyPropertyApiName: "documentId",
  titlePropertyApiName: "documentId",
  implementsInterfaces: interfaceMapping,
  properties: {
    documentId: str(),
    title: str(),
    sourceUri: str(),
    contentHash: str(),
    wordCount: int(),
    isIndexed: bool(),
    indexedAt: ts(),
    queryId: str(),
    indexId: str(),
    signalId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSearchIndex = defineObject({
  apiName: "SearchIndex",
  displayName: "Search Index",
  pluralDisplayName: "Search Indexs",
  description: "A configured search index that maps documents to searchable representations.",
  primaryKeyPropertyApiName: "indexId",
  titlePropertyApiName: "indexId",
  implementsInterfaces: interfaceMapping,
  properties: {
    indexId: str(),
    indexName: str(),
    documentCount: int(),
    vectorDimension: int(),
    isLive: bool(),
    lastReindexedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objRankingSignal = defineObject({
  apiName: "RankingSignal",
  displayName: "Ranking Signal",
  pluralDisplayName: "Ranking Signals",
  description: "A signal used to adjust document ranking within search results.",
  primaryKeyPropertyApiName: "signalId",
  titlePropertyApiName: "signalId",
  implementsInterfaces: interfaceMapping,
  properties: {
    signalId: str(),
    signalType: str(),
    weight: dbl(),
    isActive: bool(),
    targetDocumentId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSearchHistory = defineObject({
  apiName: "SearchHistory",
  displayName: "Search History",
  pluralDisplayName: "Search Historys",
  description: "A persistent record of search sessions and their associated history entries.",
  primaryKeyPropertyApiName: "historyId",
  titlePropertyApiName: "historyId",
  implementsInterfaces: interfaceMapping,
  properties: {
    historyId: str(),
    sessionLabel: str(),
    entryCount: int(),
    isPinned: bool(),
    startedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSearchPath = defineObject({
  apiName: "SearchPath",
  displayName: "Search Path",
  pluralDisplayName: "Search Paths",
  description: "A named, reusable search path definition that encodes traversal logic through the aiueos search graph.",
  primaryKeyPropertyApiName: "pathId",
  titlePropertyApiName: "pathId",
  implementsInterfaces: interfaceMapping,
  properties: {
    pathId: str(),
    pathName: str(),
    pathExpression: str(),
    hopCount: int(),
    isWasmBacked: bool(),
    compiledAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkQueryReturnsResults = defineLink({
  apiName: "queryReturnsResults",
  one: {
    object: objSearchQuery,
    metadata: {
      apiName: "resultDocuments",
      displayName: "resultDocuments",
      pluralDisplayName: "resultDocuments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDocument,
    metadata: {
      apiName: "returningQueries",
      displayName: "returningQueries",
      pluralDisplayName: "returningQueries",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "queryId",
});

export const linkIndexContainsDocuments = defineLink({
  apiName: "indexContainsDocuments",
  one: {
    object: objSearchIndex,
    metadata: {
      apiName: "indexedDocuments",
      displayName: "indexedDocuments",
      pluralDisplayName: "indexedDocuments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDocument,
    metadata: {
      apiName: "containingIndex",
      displayName: "containingIndex",
      pluralDisplayName: "containingIndex",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "indexId",
});

export const linkSignalRanksDocument = defineLink({
  apiName: "signalRanksDocument",
  one: {
    object: objRankingSignal,
    metadata: {
      apiName: "rankedDocuments",
      displayName: "rankedDocuments",
      pluralDisplayName: "rankedDocuments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDocument,
    metadata: {
      apiName: "rankingSignals",
      displayName: "rankingSignals",
      pluralDisplayName: "rankingSignals",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "signalId",
});

export const linkHistoryContainsQueries = defineLink({
  apiName: "historyContainsQueries",
  one: {
    object: objSearchHistory,
    metadata: {
      apiName: "sessionQueries",
      displayName: "sessionQueries",
      pluralDisplayName: "sessionQueries",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSearchQuery,
    metadata: {
      apiName: "containingHistory",
      displayName: "containingHistory",
      pluralDisplayName: "containingHistory",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "historyId",
});

export const linkPathExecutedByQuery = defineLink({
  apiName: "pathExecutedByQuery",
  one: {
    object: objSearchPath,
    metadata: {
      apiName: "executingQueries",
      displayName: "executingQueries",
      pluralDisplayName: "executingQueries",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSearchQuery,
    metadata: {
      apiName: "definingPath",
      displayName: "definingPath",
      pluralDisplayName: "definingPath",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "pathId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "kensakuSearchOntologyToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "kensakuSearchOntologyGovernedRecords",
      displayName: "kensakuSearchOntologyGovernedRecords",
      pluralDisplayName: "kensakuSearchOntologyGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSearchQuery,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "kensakuSearchOntologyToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "kensakuSearchOntologyDomainItems",
      displayName: "kensakuSearchOntologyDomainItems",
      pluralDisplayName: "kensakuSearchOntologyDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSearchQuery,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionCreateSearchQuery = defineCreateObjectAction({
  objectType: objSearchQuery,
  apiName: "create-search-query",
  displayName: "Create Search Query",
  description: "Creates a new search query record with the provided text and optional filters.",
  status: "active",
  parameterConfiguration: {
    queryId: reqStr(),
    queryText: reqStr(),
    filterExpression: reqStr(),
    resultCount: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionIndexDocument = defineCreateObjectAction({
  objectType: objDocument,
  apiName: "index-document",
  displayName: "Index Document",
  description: "Indexes a document into the active search index, computing embeddings and updating the content hash.",
  status: "active",
  parameterConfiguration: {
    documentId: reqStr(),
    title: reqStr(),
    sourceUri: reqStr(),
    contentHash: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionUpdateRankingSignal = defineCreateObjectAction({
  objectType: objRankingSignal,
  apiName: "update-ranking-signal",
  displayName: "Update Ranking Signal",
  description: "Updates the weight or activation state of an existing ranking signal.",
  status: "active",
  parameterConfiguration: {
    signalId: reqStr(),
    signalType: reqStr(),
    weight: reqDbl(),
    isActive: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDefineSearchPath = defineCreateObjectAction({
  objectType: objSearchPath,
  apiName: "define-search-path",
  displayName: "Define Search Path",
  description: "Creates a new search path definition with an aiueos path expression and optional WASM compilation.",
  status: "active",
  parameterConfiguration: {
    pathId: reqStr(),
    pathName: reqStr(),
    pathExpression: reqStr(),
    hopCount: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDeleteSearchHistory = defineCreateObjectAction({
  objectType: objSearchHistory,
  apiName: "delete-search-history",
  displayName: "Delete Search History",
  description: "Removes a search history session record and all associated history entries.",
  status: "active",
  parameterConfiguration: {
    historyId: reqStr(),
    sessionLabel: reqStr(),
    entryCount: reqInt(),
    isPinned: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
