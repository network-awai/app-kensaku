import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SearchIndex } from './SearchIndex.js';
import type { SearchPath } from './SearchPath.js';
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

export namespace VectorStore {
  export type PropertyKeys =
    | 'createdAt'
    | 'dimensionCount'
    | 'documentCount'
    | 'entityId'
    | 'lastIndexedAt'
    | 'searchPathId'
    | 'state'
    | 'storeName'
    | 'updatedAt';

  export interface Links {
    readonly searchIndexes: SearchIndex.ObjectSet;
    readonly searchPath: $SingleLinkAccessor<SearchPath>;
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
    readonly dimensionCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     */
    readonly documentCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     */
    readonly entityId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly lastIndexedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly searchPathId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly state: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly storeName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<VectorStore, VectorStore.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof VectorStore.Props = keyof VectorStore.Props,
  > = $Osdk.Instance<VectorStore, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof VectorStore.Props = keyof VectorStore.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface VectorStore extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'VectorStore';
  primaryKeyApiName: 'entityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: VectorStore.ObjectSet;
    props: VectorStore.Props;
    linksType: VectorStore.Links;
    strictProps: VectorStore.StrictProps;
    requiredProps: 'entityId';
    apiName: 'VectorStore';
    description: 'A vector store (RisingWave IVF / IVF+PQ) that backs semantic indexes.';
    displayName: 'Vector Store';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      searchIndexes: $ObjectMetadata.Link<SearchIndex, true>;
      searchPath: $ObjectMetadata.Link<SearchPath, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'entityId';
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
      dimensionCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      documentCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      entityId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      lastIndexedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      searchPathId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      state: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      storeName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.VectorStore';
    status: 'ACTIVE';
    titleProperty: 'storeName';
    type: 'object';
    visibility: undefined;
  };
}

export const VectorStore = {
  type: 'object',
  apiName: 'VectorStore',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.VectorStore',
  },
} satisfies VectorStore & { internalDoNotUseMetadata: { rid: string } } as VectorStore;
