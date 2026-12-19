import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SearchQuery } from './SearchQuery.js';
import type { SearchHistory } from './SearchHistory.js';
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

export namespace SearchHistoryEntry {
  export type PropertyKeys =
    | 'createdAt'
    | 'entryId'
    | 'historyId'
    | 'queryId'
    | 'queryText'
    | 'resultCount'
    | 'scope'
    | 'searchedAt'
    | 'updatedAt';

  export interface Links {
    readonly searchHistory: $SingleLinkAccessor<SearchHistory>;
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
    readonly entryId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly historyId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly queryId: $PropType['string'] | undefined;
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
     */
    readonly searchedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SearchHistoryEntry, SearchHistoryEntry.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchHistoryEntry.Props = keyof SearchHistoryEntry.Props,
  > = $Osdk.Instance<SearchHistoryEntry, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchHistoryEntry.Props = keyof SearchHistoryEntry.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SearchHistoryEntry extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SearchHistoryEntry';
  primaryKeyApiName: 'entryId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SearchHistoryEntry.ObjectSet;
    props: SearchHistoryEntry.Props;
    linksType: SearchHistoryEntry.Links;
    strictProps: SearchHistoryEntry.StrictProps;
    requiredProps: 'entryId';
    apiName: 'SearchHistoryEntry';
    description: 'One query recorded in the search history.';
    displayName: 'Search History Entry';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      searchHistory: $ObjectMetadata.Link<SearchHistory, false>;
      searchQuery: $ObjectMetadata.Link<SearchQuery, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'entryId';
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
      entryId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      historyId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      queryId: $PropertyDef<'string', 'nullable', 'single'>;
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
       */
      searchedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.SearchHistoryEntry';
    status: 'ACTIVE';
    titleProperty: 'queryText';
    type: 'object';
    visibility: undefined;
  };
}

export const SearchHistoryEntry = {
  type: 'object',
  apiName: 'SearchHistoryEntry',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entryId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SearchHistoryEntry',
  },
} satisfies SearchHistoryEntry & { internalDoNotUseMetadata: { rid: string } } as SearchHistoryEntry;
