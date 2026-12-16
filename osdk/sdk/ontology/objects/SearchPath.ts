import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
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

export namespace SearchPath {
  export type PropertyKeys =
    'createdAt' | 'entityId' | 'isActive' | 'lastModified' | 'pathClass' | 'pathExpression' | 'updatedAt';

  export interface Links {
    readonly vectorStores: VectorStore.ObjectSet;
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
    readonly entityId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly isActive: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     */
    readonly lastModified: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly pathClass: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly pathExpression: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SearchPath, SearchPath.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchPath.Props = keyof SearchPath.Props,
  > = $Osdk.Instance<SearchPath, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchPath.Props = keyof SearchPath.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SearchPath extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SearchPath';
  primaryKeyApiName: 'entityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SearchPath.ObjectSet;
    props: SearchPath.Props;
    linksType: SearchPath.Links;
    strictProps: SearchPath.StrictProps;
    requiredProps: 'entityId';
    apiName: 'SearchPath';
    description: 'A declarative route the search engine uses to resolve a query to a backend.';
    displayName: 'Search Path';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      vectorStores: $ObjectMetadata.Link<VectorStore, true>;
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
      entityId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      isActive: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      lastModified: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      pathClass: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      pathExpression: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.SearchPath';
    status: 'ACTIVE';
    titleProperty: 'pathExpression';
    type: 'object';
    visibility: undefined;
  };
}

export const SearchPath = {
  type: 'object',
  apiName: 'SearchPath',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SearchPath',
  },
} satisfies SearchPath & { internalDoNotUseMetadata: { rid: string } } as SearchPath;
