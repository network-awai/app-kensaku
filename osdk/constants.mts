export const REPO_FULL_NAME = "network-awai/app-kensaku" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.network-awai-app-kensaku-v1" as const;
export const ONTOLOGY_NAMESPACE = "network.awai.networkawaiappsearch" as const;
export const ONTOLOGY_API_NAME = "networkAwaiAppKensaku" as const;
export const ONTOLOGY_DISPLAY_NAME = "App Search Ontology" as const;
export const ONTOLOGY_SUMMARY = "Ontology for the network-awai app-kensaku system covering search paths, WASM artifacts, MCP components, vector databases, and publication provenance." as const;
export const INTERFACE_API_NAME = "DomainGovernedArtifact" as const;
export const SDK_PACKAGE_NAME = "@itonami/network-awai-app-kensaku-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "SearchPath": "entityId",
  "WasmArtifact": "entityId",
  "McpComponent": "entityId",
  "VectorStore": "entityId",
  "PublicationRecord": "entityId",
  "MigrationPlan": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "publish-wasm-artifact": {
    "objectType": "WasmArtifact",
    "primaryKey": "entityId"
  },
  "approve-publication": {
    "objectType": "PublicationRecord",
    "primaryKey": "entityId"
  },
  "deploy-mcp-component": {
    "objectType": "McpComponent",
    "primaryKey": "entityId"
  },
  "reindex-vector-store": {
    "objectType": "VectorStore",
    "primaryKey": "entityId"
  },
  "complete-migration": {
    "objectType": "MigrationPlan",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
