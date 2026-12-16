import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Document } from './Document.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace SearchSource {
  export type PropertyKeys =
    | 'createdAt'
    | 'displayName'
    | 'enabled'
    | 'lastSyncedAt'
    | 'sourceId'
    | 'sourceKind'
    | 'sourceObjectTypeApiName'
    | 'sourceOntologyRid'
    | 'sourceRepo'
    | 'updatedAt';

  export interface Links {
    readonly documents: Document.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   description: When the record was created (UTC).
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly displayName: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly enabled: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     */
    readonly lastSyncedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly sourceId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly sourceKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly sourceObjectTypeApiName: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly sourceOntologyRid: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly sourceRepo: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SearchSource, SearchSource.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchSource.Props = keyof SearchSource.Props,
  > = $Osdk.Instance<SearchSource, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchSource.Props = keyof SearchSource.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SearchSource extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SearchSource';
  primaryKeyApiName: 'sourceId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SearchSource.ObjectSet;
    props: SearchSource.Props;
    linksType: SearchSource.Links;
    strictProps: SearchSource.StrictProps;
    requiredProps: 'sourceId';
    apiName: 'SearchSource';
    description: "A place Kensaku searches: the web, or a sibling Awai app's object type referenced by api name.";
    displayName: 'Search Source';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      documents: $ObjectMetadata.Link<Document, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'sourceId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   description: When the record was created (UTC).
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      displayName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      enabled: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      lastSyncedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      sourceId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      sourceKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      sourceObjectTypeApiName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      sourceOntologyRid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      sourceRepo: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.SearchSource';
    status: 'ACTIVE';
    titleProperty: 'displayName';
    type: 'object';
    visibility: undefined;
  };
}

export const SearchSource = {
  type: 'object',
  apiName: 'SearchSource',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'sourceId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SearchSource',
  },
} satisfies SearchSource & { internalDoNotUseMetadata: { rid: string } } as SearchSource;
