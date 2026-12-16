// Builds @osdk/maker definitions (object, link and action types) from an
// OntologySpec. Imported by the Maker entry files (ontology*.mts) only.
import {
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineDeleteObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
  importOntologyEntity,
  type ObjectType,
} from "@osdk/maker";
import type { ActionSpec, OntologySpec, PropSpec } from "./oac-spec.mts";

type MakerObject = ReturnType<typeof defineObject>;

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({ label: value, value: { type: "string" as const, string: value } })),
});

function allowedValuesFor(prop: PropSpec) {
  if (prop.enum) return oneOf(prop.enum);
  if (prop.kind === "string" && (prop.maxLength !== undefined || prop.pattern !== undefined)) {
    return {
      type: "text" as const,
      ...(prop.maxLength !== undefined ? { maxLength: prop.maxLength } : {}),
      ...(prop.pattern !== undefined ? { regex: prop.pattern } : {}),
    };
  }
  if ((prop.kind === "integer" || prop.kind === "double") && (prop.min !== undefined || prop.max !== undefined)) {
    const bound = (n: number) =>
      prop.kind === "integer" ? { type: "integer" as const, integer: n } : { type: "double" as const, double: n };
    return {
      type: "range" as const,
      ...(prop.min !== undefined ? { min: bound(prop.min) } : {}),
      ...(prop.max !== undefined ? { max: bound(prop.max) } : {}),
    };
  }
  return undefined;
}

export interface BuildOptions {
  /** Adjust each object definition before defineObject (e.g. add implementsInterfaces or sharedPropertyType). */
  readonly decorateObject?: (apiName: string, def: Record<string, unknown>) => Record<string, unknown>;
}

export function buildOntology(spec: OntologySpec, options: BuildOptions = {}) {
  const objects = new Map<string, MakerObject | ObjectType>();

  for (const ext of spec.externals) {
    const entity = {
      __type: OntologyEntityTypeEnum.OBJECT_TYPE,
      apiName: ext.apiName,
      displayName: ext.displayName,
      pluralDisplayName: ext.pluralDisplayName,
      primaryKeyPropertyApiName: ext.primaryKey,
      titlePropertyApiName: ext.title,
      properties: Object.entries(ext.properties).map(([apiName, type]) => ({ apiName, type, displayName: apiName })),
    };
    importOntologyEntity(entity as unknown as Parameters<typeof importOntologyEntity>[0]);
    objects.set(ext.apiName, entity as unknown as ObjectType);
  }

  for (const o of spec.objects) {
    const properties: Record<string, { type: PropSpec["kind"]; displayName: string; description?: string }> = {};
    for (const [name, p] of Object.entries(o.properties)) {
      properties[name] = { type: p.kind, displayName: name, ...(p.description ? { description: p.description } : {}) };
    }
    const def: Record<string, unknown> = {
      apiName: o.apiName,
      displayName: o.displayName,
      pluralDisplayName: o.pluralDisplayName,
      description: o.description,
      primaryKeyPropertyApiName: o.primaryKey,
      titlePropertyApiName: o.title,
      properties,
    };
    const decorated = options.decorateObject ? options.decorateObject(o.apiName, def) : def;
    objects.set(o.apiName, defineObject(decorated as unknown as Parameters<typeof defineObject>[0]));
  }

  const must = (apiName: string) => {
    const found = objects.get(apiName);
    if (!found) throw new Error(`Unknown object type in spec: ${apiName}`);
    return found;
  };

  const links = spec.links.map((l) =>
    defineLink({
      apiName: l.apiName,
      one: {
        object: must(l.one) as MakerObject,
        metadata: { apiName: l.oneToManyName, displayName: l.oneToManyName, pluralDisplayName: l.oneToManyName, visibility: "NORMAL" },
      },
      toMany: {
        object: must(l.many) as MakerObject,
        metadata: { apiName: l.manyToOneName, displayName: l.manyToOneName, pluralDisplayName: l.manyToOneName, visibility: "NORMAL" },
      },
      manyForeignKeyProperty: l.foreignKey,
    }),
  );

  const actions = spec.actions.map((a) => buildAction(spec, a, must(a.objectType) as MakerObject));
  return { objects, links, actions };
}

function buildAction(spec: OntologySpec, a: ActionSpec, objectType: MakerObject) {
  const o = spec.objects.find((x) => x.apiName === a.objectType);
  if (!o) throw new Error(`Action ${a.apiName} targets unknown object ${a.objectType}`);
  const base = { objectType, apiName: a.apiName, displayName: a.displayName, description: a.description, status: "active" as const };
  if (a.kind === "delete") return defineDeleteObjectAction(base);

  const params = new Set(a.params ?? []);
  if (a.kind === "create") params.add(o.primaryKey);
  const required = new Set(a.requiredParams ?? []);
  if (a.kind === "create") required.add(o.primaryKey);
  const excludedProperties = Object.keys(o.properties).filter((p) => !params.has(p) || (a.kind === "modify" && p === o.primaryKey));
  const parameterConfiguration: Record<string, Record<string, unknown>> = {};
  for (const name of params) {
    if (a.kind === "modify" && name === o.primaryKey) continue;
    const prop = o.properties[name];
    if (!prop) throw new Error(`Action ${a.apiName} parameter ${name} is not a property of ${o.apiName}`);
    const allowed = allowedValuesFor(prop);
    parameterConfiguration[name] = { required: required.has(name), ...(allowed ? { allowedValues: allowed } : {}) };
  }
  const def = { ...base, excludedProperties, parameterConfiguration } as Parameters<typeof defineCreateObjectAction>[0];
  return a.kind === "create" ? defineCreateObjectAction(def) : defineModifyObjectAction(def);
}
