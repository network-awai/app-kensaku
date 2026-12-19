import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/client';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchHistoryEntry } from '../objects/SearchHistoryEntry.js';

export namespace searchHistory {
  export interface Signature {
    /**
     * The user's recent searches, newest first, optionally since a time.
     */
    (query: searchHistory.Parameters): Promise<searchHistory.ReturnType>;
  }

  export interface Parameters {
    /**
     *   description: Maximum entries (1-500).
     */
    readonly limit: QueryParam.PrimitiveType<'integer'>;

    /**
     *   description: Only entries searched at or after this time.
     */
    readonly since: QueryParam.PrimitiveType<'timestamp'>;
  }

  export type ReturnType = Array<QueryResult.ObjectType<SearchHistoryEntry>>;
}

/**
 * The user's recent searches, newest first, optionally since a time.
 */
export interface searchHistory extends QueryDefinition<searchHistory.Signature>, VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'searchHistory';
    description: "The user's recent searches, newest first, optionally since a time.";
    displayName: 'Search History';
    rid: 'ri.function-registry.main.function.network-awai-app-kensaku.searchHistory';
    type: 'query';
    version: '1.0.0';
    isFixedVersion: false;
    parameters: {
      /**
       *   description: Maximum entries (1-500).
       */
      limit: {
        description: 'Maximum entries (1-500).';
        nullable: false;
        type: 'integer';
      };
      /**
       *   description: Only entries searched at or after this time.
       */
      since: {
        description: 'Only entries searched at or after this time.';
        nullable: false;
        type: 'timestamp';
      };
    };
    output: {
      array: {
        type: 'object';
        object: 'SearchHistoryEntry';
        nullable: false;
      };
      nullable: false;
      type: 'array';
    };
    signature: searchHistory.Signature;
  };
  apiName: 'searchHistory';
  type: 'query';
  version: '1.0.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * The user's recent searches, newest first, optionally since a time.
 */
export const searchHistory: searchHistory = {
  apiName: 'searchHistory',
  type: 'query',
  version: '1.0.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
