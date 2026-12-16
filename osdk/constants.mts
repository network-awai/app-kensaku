import { actions as userActions, objects as userObjects } from "./ontology-spec.mts";
import { actions as metaActions, objects as metaObjects, REPO_META_NAMESPACE } from "./repo-meta.spec.mts";

export const REPO_FULL_NAME = "network-awai/app-kensaku" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.network-awai-app-kensaku-v1" as const;
export const REPO_META_ONTOLOGY_RID = "ri.ontology.main.ontology.network-awai-app-kensaku-repo-meta-v1" as const;
export const ONTOLOGY_NAMESPACE = "network.awai.networkawaiappsearch" as const;
export const ONTOLOGY_API_NAME = "networkAwaiAppKensaku" as const;
export const ONTOLOGY_DISPLAY_NAME = "Kensaku Search Ontology" as const;
export const ONTOLOGY_SUMMARY =
  "User ontology for Awai Kensaku (search): queries, indexed documents, indexes, ranking signals, result pages, search history, search sources across sibling Awai apps, vector stores and search paths." as const;
export const SDK_PACKAGE_NAME = "@itonami/network-awai-app-kensaku-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const CONSENT_SCOPE_RULE = "KOTOBA-164" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS: Readonly<Record<string, string>> = Object.fromEntries(
  userObjects.map((o) => [o.apiName, o.primaryKey]),
);
export const ACTION_BINDINGS: Readonly<Record<string, { objectType: string; kind: string }>> = Object.fromEntries(
  userActions.map((a) => [a.apiName, { objectType: a.objectType, kind: a.kind }]),
);
export const REPO_META_OBJECT_TYPES: readonly string[] = metaObjects.map((o) => `${REPO_META_NAMESPACE}${o.apiName}`);
export const REPO_META_ACTIONS: readonly string[] = metaActions.map((a) => `${REPO_META_NAMESPACE}${a.apiName}`);
export type ActionApiName = string;
