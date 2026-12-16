// Ontology-as-Code spec types shared by the user ontology, the repo-meta
// namespace and the runtime. Pure data: no @osdk/maker import, so the runtime,
// the Functions and the tests read the same definitions that Maker compiles.

export type PropKind = "string" | "integer" | "double" | "boolean" | "timestamp";

export interface PropSpec {
  readonly kind: PropKind;
  readonly required?: boolean;
  readonly enum?: readonly string[];
  readonly maxLength?: number;
  readonly pattern?: string;
  readonly min?: number;
  readonly max?: number;
  readonly description?: string;
}

export interface ObjectSpec {
  readonly apiName: string;
  readonly displayName: string;
  readonly pluralDisplayName: string;
  readonly description: string;
  readonly primaryKey: string;
  readonly title: string;
  readonly properties: Readonly<Record<string, PropSpec>>;
}

/** An object type owned by another app's ontology, used by reference only. */
export interface ExternalObjectRef {
  readonly apiName: string;
  readonly displayName: string;
  readonly pluralDisplayName: string;
  readonly primaryKey: string;
  readonly title: string;
  readonly repo: string;
  readonly ontologyRid: string;
  readonly properties: Readonly<Record<string, PropKind>>;
}

export interface LinkSpec {
  readonly apiName: string;
  /** The "one" side (object or external ref apiName). */
  readonly one: string;
  /** Link api name seen from the one side (points to many). */
  readonly oneToManyName: string;
  /** The "many" side, which holds the foreign key. */
  readonly many: string;
  /** Link api name seen from the many side (points to one). */
  readonly manyToOneName: string;
  readonly foreignKey: string;
}

export type ImpactScope = "self" | "workspace" | "external";

/** KOTOBA-164 consent inputs: reversibility, impact scope, external transmission, personal data. */
export interface ConsentProfile {
  readonly reversible: boolean;
  readonly impactScope: ImpactScope;
  readonly externalTransmission: boolean;
  readonly personalData: boolean;
}

export type ActionKind = "create" | "modify" | "delete";

export interface ActionContext {
  readonly now: string;
  get(objectType: string, primaryKey: string): Record<string, unknown> | undefined;
  list(objectType: string): ReadonlyArray<Record<string, unknown>>;
}

export interface ActionSpec {
  readonly apiName: string;
  readonly kind: ActionKind;
  readonly objectType: string;
  readonly displayName: string;
  readonly description: string;
  /** Editable properties (create/modify). The primary key is always a parameter. */
  readonly params?: readonly string[];
  /** Parameters required by this action (subset of params). */
  readonly requiredParams?: readonly string[];
  /** Static consent profile, or one derived from the parameters. */
  readonly consent?: ConsentProfile | ((params: Readonly<Record<string, unknown>>) => ConsentProfile);
  /** Domain validation rule: return a reason to reject, or undefined to admit. */
  readonly validate?: (params: Readonly<Record<string, unknown>>, ctx: ActionContext) => string | undefined;
}

export interface OntologySpec {
  readonly objects: readonly ObjectSpec[];
  readonly externals: readonly ExternalObjectRef[];
  readonly links: readonly LinkSpec[];
  readonly actions: readonly ActionSpec[];
}

export const str = (extra: Omit<PropSpec, "kind"> = {}): PropSpec => ({ kind: "string", ...extra });
export const int = (extra: Omit<PropSpec, "kind"> = {}): PropSpec => ({ kind: "integer", ...extra });
export const dbl = (extra: Omit<PropSpec, "kind"> = {}): PropSpec => ({ kind: "double", ...extra });
export const bool = (extra: Omit<PropSpec, "kind"> = {}): PropSpec => ({ kind: "boolean", ...extra });
export const ts = (extra: Omit<PropSpec, "kind"> = {}): PropSpec => ({ kind: "timestamp", ...extra });
export const id = (description?: string): PropSpec => ({
  kind: "string",
  required: true,
  maxLength: 128,
  pattern: "^[A-Za-z0-9][A-Za-z0-9._:-]*$",
  description,
});
export const choice = (values: readonly string[], extra: Omit<PropSpec, "kind" | "enum"> = {}): PropSpec => ({
  kind: "string",
  enum: values,
  ...extra,
});

export function objectByApiName(spec: OntologySpec, apiName: string): ObjectSpec | undefined {
  return spec.objects.find((o) => o.apiName === apiName);
}
