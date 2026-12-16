// Repository-management ontology for app-kensaku (namespace "repometa.").
// These describe how the repo is built and published, not user data, so they
// are kept out of the user ontology. They reference user types by api name only.
import { bool, id, int, str, ts, type ActionSpec, type ExternalObjectRef, type ObjectSpec, type OntologySpec } from "./oac-spec.mts";

export const REPO_META_NAMESPACE = "repometa." as const;
export const EXECUTION_MODE_VALUES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export const GOVERNANCE_STATUS_VALUES = ["admitted", "passed", "recorded", "blocked"] as const;

const governance = {
  validationDigest: str({ maxLength: 64, pattern: "^[0-9a-f]{64}$" }),
  executionMode: str({ enum: EXECUTION_MODE_VALUES }),
  governanceStatus: str({ enum: GOVERNANCE_STATUS_VALUES }),
  createdAt: ts(),
  updatedAt: ts(),
} as const;

export const objects: readonly ObjectSpec[] = [
  {
    apiName: "WasmArtifact",
    displayName: "WASM Artifact",
    pluralDisplayName: "WASM Artifacts",
    description: "A compiled WebAssembly binary produced from the search path logic (aiueos/search_path.cljk).",
    primaryKey: "entityId",
    title: "artifactName",
    properties: {
      entityId: id(),
      artifactName: str({ required: true, maxLength: 256 }),
      searchPathId: str({ maxLength: 128 }),
      byteSize: int({ min: 0 }),
      isPublished: bool(),
      buildTimestamp: ts(),
      ...governance,
    },
  },
  {
    apiName: "McpComponent",
    displayName: "MCP Component",
    pluralDisplayName: "MCP Components",
    description: "The search MCP component (appview/search-mcp-component).",
    primaryKey: "entityId",
    title: "componentName",
    properties: {
      entityId: id(),
      componentName: str({ required: true, maxLength: 256 }),
      entryPoint: str({ maxLength: 512 }),
      wasmArtifactId: str({ maxLength: 128 }),
      isDeployed: bool(),
      deployedAt: ts(),
      ...governance,
    },
  },
  {
    apiName: "PublicationRecord",
    displayName: "Publication Record",
    pluralDisplayName: "Publication Records",
    description: "Provenance of a WASM artifact publication.",
    primaryKey: "entityId",
    title: "publicationId",
    properties: {
      entityId: id(),
      publicationId: str({ required: true, maxLength: 128 }),
      wasmArtifactId: str({ maxLength: 128 }),
      publishedBy: str({ maxLength: 128, description: "Agent or bot id, never a person's name." }),
      isApproved: bool(),
      publishedAt: ts(),
      ...governance,
    },
  },
  {
    apiName: "MigrationPlan",
    displayName: "Migration Plan",
    pluralDisplayName: "Migration Plans",
    description: "A schema migration plan (migration.edn).",
    primaryKey: "entityId",
    title: "migrationId",
    properties: {
      entityId: id(),
      migrationId: str({ required: true, maxLength: 128 }),
      vectorStoreId: str({ maxLength: 128 }),
      sourceVersion: str({ maxLength: 64 }),
      targetVersion: str({ maxLength: 64 }),
      isCompleted: bool(),
      completedAt: ts(),
      ...governance,
    },
  },
];

const userRef = (apiName: string, displayName: string): ExternalObjectRef => ({
  apiName,
  displayName,
  pluralDisplayName: `${displayName}s`,
  primaryKey: "entityId",
  title: "entityId",
  repo: "network-awai/app-kensaku",
  ontologyRid: "ri.ontology.main.ontology.network-awai-app-kensaku-v1",
  properties: { entityId: "string" },
});

export const externals: readonly ExternalObjectRef[] = [userRef("SearchPath", "Search Path"), userRef("VectorStore", "Vector Store")];

const governed = ["executionMode", "governanceStatus", "validationDigest"] as const;

export const actions: readonly ActionSpec[] = [
  {
    apiName: "publish-wasm-artifact",
    kind: "create",
    objectType: "WasmArtifact",
    displayName: "Publish WASM Artifact",
    description: "Records a built WASM artifact for publication.",
    params: ["artifactName", "searchPathId", "byteSize", "isPublished", "buildTimestamp", ...governed],
    requiredParams: ["artifactName", "byteSize"],
    validate: (p) => (p.isPublished === true ? "An artifact is published only after its PublicationRecord is approved" : undefined),
  },
  {
    apiName: "approve-publication",
    kind: "create",
    objectType: "PublicationRecord",
    displayName: "Approve Publication",
    description: "Approves the publication of a WASM artifact.",
    params: ["publicationId", "wasmArtifactId", "publishedBy", "isApproved", "publishedAt", ...governed],
    requiredParams: ["publicationId", "wasmArtifactId"],
    validate: (p, ctx) => (ctx.get("WasmArtifact", String(p.wasmArtifactId)) ? undefined : "WasmArtifact not found"),
  },
  {
    apiName: "deploy-mcp-component",
    kind: "create",
    objectType: "McpComponent",
    displayName: "Deploy MCP Component",
    description: "Records an MCP component deployment backed by an approved artifact.",
    params: ["componentName", "entryPoint", "wasmArtifactId", "isDeployed", "deployedAt", ...governed],
    requiredParams: ["componentName", "wasmArtifactId"],
    validate: (p, ctx) =>
      ctx.list("PublicationRecord").some((r) => r.wasmArtifactId === p.wasmArtifactId && r.isApproved === true)
        ? undefined
        : "The consumed WasmArtifact has no approved PublicationRecord",
  },
  {
    apiName: "complete-migration",
    kind: "create",
    objectType: "MigrationPlan",
    displayName: "Complete Migration",
    description: "Records a completed schema migration.",
    params: ["migrationId", "vectorStoreId", "sourceVersion", "targetVersion", "isCompleted", "completedAt", ...governed],
    requiredParams: ["migrationId", "sourceVersion", "targetVersion"],
    validate: (p) => (p.sourceVersion === p.targetVersion ? "sourceVersion and targetVersion must differ" : undefined),
  },
];

export const links = [
  { apiName: "searchPathProducesWasm", one: "SearchPath", oneToManyName: "producedArtifacts", many: "WasmArtifact", manyToOneName: "sourceSearchPath", foreignKey: "searchPathId" },
  { apiName: "wasmArtifactHasPublication", one: "WasmArtifact", oneToManyName: "publicationRecords", many: "PublicationRecord", manyToOneName: "publishedArtifact", foreignKey: "wasmArtifactId" },
  { apiName: "wasmArtifactConsumedByMcpComponent", one: "WasmArtifact", oneToManyName: "consumingComponents", many: "McpComponent", manyToOneName: "consumedArtifact", foreignKey: "wasmArtifactId" },
  { apiName: "vectorStoreGovernedByMigration", one: "VectorStore", oneToManyName: "migrationPlans", many: "MigrationPlan", manyToOneName: "vectorStore", foreignKey: "vectorStoreId" },
] as const;

export const repoMetaOntologySpec: OntologySpec = { objects, externals, links, actions };
