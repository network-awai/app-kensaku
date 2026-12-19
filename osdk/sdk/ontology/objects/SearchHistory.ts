import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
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

export namespace SearchHistory {
  export type PropertyKeys = 'clearedBefore' | 'createdAt' | 'historyId' | 'paused' | 'retentionDays' | 'updatedAt';

  export interface Links {
    readonly entries: SearchHistoryEntry.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   description: Entries searched before this time were deleted by clear-history.
     */
    readonly clearedBefore: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record was created (UTC).
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly historyId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly paused: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   description: 0 keeps history until cleared.
     */
    readonly retentionDays: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SearchHistory, SearchHistory.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchHistory.Props = keyof SearchHistory.Props,
  > = $Osdk.Instance<SearchHistory, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchHistory.Props = keyof SearchHistory.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SearchHistory extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SearchHistory';
  primaryKeyApiName: 'historyId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SearchHistory.ObjectSet;
    props: SearchHistory.Props;
    linksType: SearchHistory.Links;
    strictProps: SearchHistory.StrictProps;
    requiredProps: 'historyId';
    apiName: 'SearchHistory';
    description: "The user's search history settings: paused or not, retention and the last clear.";
    displayName: 'Search History';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      entries: $ObjectMetadata.Link<SearchHistoryEntry, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'historyId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   description: Entries searched before this time were deleted by clear-history.
       */
      clearedBefore: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record was created (UTC).
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      historyId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      paused: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: 0 keeps history until cleared.
       */
      retentionDays: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.SearchHistory';
    status: 'ACTIVE';
    titleProperty: 'historyId';
    type: 'object';
    visibility: undefined;
  };
}

export const SearchHistory = {
  type: 'object',
  apiName: 'SearchHistory',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'historyId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SearchHistory',
  },
} satisfies SearchHistory & { internalDoNotUseMetadata: { rid: string } } as SearchHistory;
