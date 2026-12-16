import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SearchQuery } from './SearchQuery.js';
import type { SearchResult } from './SearchResult.js';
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

export namespace ResultPage {
  export type PropertyKeys =
    'createdAt' | 'hasNextPage' | 'pageNumber' | 'pageSize' | 'queryId' | 'resultPageId' | 'totalResults' | 'updatedAt';

  export interface Links {
    readonly results: SearchResult.ObjectSet;
    readonly searchQuery: $SingleLinkAccessor<SearchQuery>;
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
    readonly hasNextPage: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     */
    readonly pageNumber: $PropType['integer'] | undefined;
    /**
     *   property status: active
     */
    readonly pageSize: $PropType['integer'] | undefined;
    /**
     *   property status: active
     */
    readonly queryId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly resultPageId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly totalResults: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ResultPage, ResultPage.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ResultPage.Props = keyof ResultPage.Props,
  > = $Osdk.Instance<ResultPage, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ResultPage.Props = keyof ResultPage.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ResultPage extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ResultPage';
  primaryKeyApiName: 'resultPageId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ResultPage.ObjectSet;
    props: ResultPage.Props;
    linksType: ResultPage.Links;
    strictProps: ResultPage.StrictProps;
    requiredProps: 'resultPageId';
    apiName: 'ResultPage';
    description: 'One page of results returned for a query.';
    displayName: 'Result Page';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      results: $ObjectMetadata.Link<SearchResult, true>;
      searchQuery: $ObjectMetadata.Link<SearchQuery, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'resultPageId';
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
      hasNextPage: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      pageNumber: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      pageSize: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      queryId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      resultPageId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      totalResults: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.ResultPage';
    status: 'ACTIVE';
    titleProperty: 'resultPageId';
    type: 'object';
    visibility: undefined;
  };
}

export const ResultPage = {
  type: 'object',
  apiName: 'ResultPage',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'resultPageId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ResultPage',
  },
} satisfies ResultPage & { internalDoNotUseMetadata: { rid: string } } as ResultPage;
