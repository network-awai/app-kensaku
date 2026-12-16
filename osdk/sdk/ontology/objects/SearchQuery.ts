import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ResultPage } from './ResultPage.js';
import type { SearchHistoryEntry } from './SearchHistoryEntry.js';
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

export namespace SearchQuery {
  export type PropertyKeys =
    | 'createdAt'
    | 'language'
    | 'pageSize'
    | 'queryId'
    | 'queryText'
    | 'resultCount'
    | 'scope'
    | 'sourceKinds'
    | 'state'
    | 'submittedAt'
    | 'updatedAt';

  export interface Links {
    readonly historyEntries: SearchHistoryEntry.ObjectSet;
    readonly resultPages: ResultPage.ObjectSet;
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
    readonly language: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly pageSize: $PropType['integer'] | undefined;
    /**
     *   property status: active
     */
    readonly queryId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly queryText: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly resultCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     */
    readonly scope: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: Comma-separated SOURCE_KINDS the query searched.
     */
    readonly sourceKinds: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly state: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly submittedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SearchQuery, SearchQuery.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchQuery.Props = keyof SearchQuery.Props,
  > = $Osdk.Instance<SearchQuery, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchQuery.Props = keyof SearchQuery.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SearchQuery extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SearchQuery';
  primaryKeyApiName: 'queryId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SearchQuery.ObjectSet;
    props: SearchQuery.Props;
    linksType: SearchQuery.Links;
    strictProps: SearchQuery.StrictProps;
    requiredProps: 'queryId';
    apiName: 'SearchQuery';
    description: 'One search the user ran: the text, the scope and the sources it covered.';
    displayName: 'Query';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      historyEntries: $ObjectMetadata.Link<SearchHistoryEntry, true>;
      resultPages: $ObjectMetadata.Link<ResultPage, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'queryId';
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
      language: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      pageSize: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      queryId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      queryText: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      resultCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      scope: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: Comma-separated SOURCE_KINDS the query searched.
       */
      sourceKinds: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      state: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      submittedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.SearchQuery';
    status: 'ACTIVE';
    titleProperty: 'queryText';
    type: 'object';
    visibility: undefined;
  };
}

export const SearchQuery = {
  type: 'object',
  apiName: 'SearchQuery',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'queryId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SearchQuery',
  },
} satisfies SearchQuery & { internalDoNotUseMetadata: { rid: string } } as SearchQuery;
