import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Document } from './Document.js';
import type { RankingSignal } from './RankingSignal.js';
import type { VectorStore } from './VectorStore.js';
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

export namespace SearchIndex {
  export type PropertyKeys =
    | 'createdAt'
    | 'documentCount'
    | 'indexId'
    | 'kind'
    | 'lastBuiltAt'
    | 'name'
    | 'state'
    | 'updatedAt'
    | 'vectorStoreId';

  export interface Links {
    readonly documents: Document.ObjectSet;
    readonly rankingSignals: RankingSignal.ObjectSet;
    readonly vectorStore: $SingleLinkAccessor<VectorStore>;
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
    readonly documentCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     */
    readonly indexId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly kind: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly lastBuiltAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly name: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly state: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly vectorStoreId: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SearchIndex, SearchIndex.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchIndex.Props = keyof SearchIndex.Props,
  > = $Osdk.Instance<SearchIndex, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchIndex.Props = keyof SearchIndex.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SearchIndex extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SearchIndex';
  primaryKeyApiName: 'indexId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SearchIndex.ObjectSet;
    props: SearchIndex.Props;
    linksType: SearchIndex.Links;
    strictProps: SearchIndex.StrictProps;
    requiredProps: 'indexId';
    apiName: 'SearchIndex';
    description: 'A searchable index of documents (lexical, vector or hybrid).';
    displayName: 'Index';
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
      rankingSignals: $ObjectMetadata.Link<RankingSignal, true>;
      vectorStore: $ObjectMetadata.Link<VectorStore, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'indexId';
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
      documentCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      indexId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      kind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      lastBuiltAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      state: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      vectorStoreId: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.SearchIndex';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const SearchIndex = {
  type: 'object',
  apiName: 'SearchIndex',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'indexId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SearchIndex',
  },
} satisfies SearchIndex & { internalDoNotUseMetadata: { rid: string } } as SearchIndex;
