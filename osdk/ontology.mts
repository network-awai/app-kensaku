import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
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

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description: "SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});
export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description: "Palantir OSDK governed execution mode.",
});
export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description: "Green-Cross ADR-2608130100 egress posture (false by default).",
});
export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance state.",
});

export const domainGovernedArtifact = defineInterface({
  apiName: "DomainGovernedArtifact",
  displayName: "DomainGovernedArtifact",
  description: "Common governed interface for network-awai/app-kensaku under ADR-2608130100 and ADR-0093.",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: domainGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objSearchPath = defineObject({
  apiName: "SearchPath",
  displayName: "Search Path",
  pluralDisplayName: "Search Paths",
  description: "A declarative search path definition used by the aiueos search engine to resolve query routes.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    pathExpression: str(),
    isActive: bool(),
    lastModified: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objWasmArtifact = defineObject({
  apiName: "WasmArtifact",
  displayName: "WASM Artifact",
  pluralDisplayName: "WASM Artifacts",
  description: "A compiled WebAssembly binary produced from ClojureScript search path logic.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    artifactName: str(),
    byteSize: int(),
    isPublished: bool(),
    buildTimestamp: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objMcpComponent = defineObject({
  apiName: "McpComponent",
  displayName: "MCP Component",
  pluralDisplayName: "MCP Components",
  description: "A Model Context Protocol component rendered via ClojureScript for search interactions.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    componentName: str(),
    entryPoint: str(),
    isDeployed: bool(),
    deployedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objVectorStore = defineObject({
  apiName: "VectorStore",
  displayName: "Vector Store",
  pluralDisplayName: "Vector Stores",
  description: "A LanceDB-backed vector store instance used for semantic search indexing.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    storeName: str(),
    dimensionCount: int(),
    documentCount: int(),
    lastIndexedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objPublicationRecord = defineObject({
  apiName: "PublicationRecord",
  displayName: "Publication Record",
  pluralDisplayName: "Publication Records",
  description: "A provenance record tracking the publication lifecycle of a WASM artifact.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    publicationId: str(),
    publishedBy: str(),
    isApproved: bool(),
    publishedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objMigrationPlan = defineObject({
  apiName: "MigrationPlan",
  displayName: "Migration Plan",
  pluralDisplayName: "Migration Plans",
  description: "A data migration plan defined in EDN for transitioning between schema versions.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    migrationId: str(),
    sourceVersion: str(),
    targetVersion: str(),
    isCompleted: bool(),
    completedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkSearchPathProducesWasm = defineLink({
  apiName: "searchPathProducesWasm",
  one: {
    object: objSearchPath,
    metadata: {
      apiName: "producedArtifacts",
      displayName: "producedArtifacts",
      pluralDisplayName: "producedArtifacts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWasmArtifact,
    metadata: {
      apiName: "sourceSearchPath",
      displayName: "sourceSearchPath",
      pluralDisplayName: "sourceSearchPath",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkWasmArtifactHasPublication = defineLink({
  apiName: "wasmArtifactHasPublication",
  one: {
    object: objWasmArtifact,
    metadata: {
      apiName: "publicationRecords",
      displayName: "publicationRecords",
      pluralDisplayName: "publicationRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objPublicationRecord,
    metadata: {
      apiName: "publishedArtifact",
      displayName: "publishedArtifact",
      pluralDisplayName: "publishedArtifact",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkMcpComponentConsumesWasm = defineLink({
  apiName: "mcpComponentConsumesWasm",
  one: {
    object: objMcpComponent,
    metadata: {
      apiName: "consumedArtifacts",
      displayName: "consumedArtifacts",
      pluralDisplayName: "consumedArtifacts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWasmArtifact,
    metadata: {
      apiName: "providingComponent",
      displayName: "providingComponent",
      pluralDisplayName: "providingComponent",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkVectorStoreIndexedBySearchPath = defineLink({
  apiName: "vectorStoreIndexedBySearchPath",
  one: {
    object: objSearchPath,
    metadata: {
      apiName: "linkedVectorStores",
      displayName: "linkedVectorStores",
      pluralDisplayName: "linkedVectorStores",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objVectorStore,
    metadata: {
      apiName: "indexingSearchPath",
      displayName: "indexingSearchPath",
      pluralDisplayName: "indexingSearchPath",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkMigrationPlanAffectsVectorStore = defineLink({
  apiName: "migrationPlanAffectsVectorStore",
  one: {
    object: objMigrationPlan,
    metadata: {
      apiName: "affectedStores",
      displayName: "affectedStores",
      pluralDisplayName: "affectedStores",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objVectorStore,
    metadata: {
      apiName: "governingMigration",
      displayName: "governingMigration",
      pluralDisplayName: "governingMigration",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const actionPublishWasmArtifact = defineCreateObjectAction({
  objectType: objWasmArtifact,
  apiName: "publish-wasm-artifact",
  displayName: "Publish WASM Artifact",
  description: "Marks a WASM artifact as published and creates a publication record.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    artifactName: reqStr(),
    byteSize: reqInt(),
    isPublished: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionApprovePublication = defineCreateObjectAction({
  objectType: objPublicationRecord,
  apiName: "approve-publication",
  displayName: "Approve Publication",
  description: "Approves a pending publication record for release.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    publicationId: reqStr(),
    publishedBy: reqStr(),
    isApproved: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDeployMcpComponent = defineCreateObjectAction({
  objectType: objMcpComponent,
  apiName: "deploy-mcp-component",
  displayName: "Deploy MCP Component",
  description: "Deploys an MCP component to the production environment.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    componentName: reqStr(),
    entryPoint: reqStr(),
    isDeployed: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionReindexVectorStore = defineCreateObjectAction({
  objectType: objVectorStore,
  apiName: "reindex-vector-store",
  displayName: "Reindex Vector Store",
  description: "Triggers a full reindexing of the vector store documents.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    storeName: reqStr(),
    dimensionCount: reqInt(),
    documentCount: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCompleteMigration = defineCreateObjectAction({
  objectType: objMigrationPlan,
  apiName: "complete-migration",
  displayName: "Complete Migration",
  description: "Marks a migration plan as completed after successful execution.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    migrationId: reqStr(),
    sourceVersion: reqStr(),
    targetVersion: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
