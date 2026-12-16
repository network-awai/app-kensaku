import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/client';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace search {
  export interface Signature {
    /**
     * Ranked documents for a query across the web and the enabled sibling-app sources.
     */
    (query: search.Parameters): Promise<search.ReturnType>;
  }

  export interface Parameters {
    /**
     *   description: Maximum results (1-100).
     */
    readonly limit: QueryParam.PrimitiveType<'integer'>;

    /**
     *   description: What the user typed.
     */
    readonly queryText: QueryParam.PrimitiveType<'string'>;

    /**
     *   description: Limit to these source kinds (empty = all).
     */
    readonly sourceKinds: ReadonlyArray<QueryParam.PrimitiveType<'string'>>;
  }

  export type ReturnType = Array<{
    documentId: QueryResult.PrimitiveType<'string'>;

    rank: QueryResult.PrimitiveType<'integer'>;

    score: QueryResult.PrimitiveType<'double'>;

    snippet?: QueryResult.PrimitiveType<'string'>;

    sourceKind: QueryResult.PrimitiveType<'string'>;

    title: QueryResult.PrimitiveType<'string'>;

    url?: QueryResult.PrimitiveType<'string'>;
  }>;
}

/**
 * Ranked documents for a query across the web and the enabled sibling-app sources.
 */
export interface search extends QueryDefinition<search.Signature>, VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'search';
    description: 'Ranked documents for a query across the web and the enabled sibling-app sources.';
    displayName: 'Search';
    rid: 'ri.function-registry.main.function.network-awai-app-kensaku.search';
    type: 'query';
    version: '1.0.0';
    isFixedVersion: false;
    parameters: {
      /**
       *   description: Maximum results (1-100).
       */
      limit: {
        description: 'Maximum results (1-100).';
        nullable: false;
        type: 'integer';
      };
      /**
       *   description: What the user typed.
       */
      queryText: {
        description: 'What the user typed.';
        nullable: false;
        type: 'string';
      };
      /**
       *   description: Limit to these source kinds (empty = all).
       */
      sourceKinds: {
        array: {
          type: 'string';
          nullable: false;
        };
        description: 'Limit to these source kinds (empty = all).';
        nullable: false;
        type: 'array';
      };
    };
    output: {
      array: {
        type: 'struct';
        struct: {
          documentId: {
            type: 'string';
            nullable: false;
          };
          title: {
            type: 'string';
            nullable: false;
          };
          sourceKind: {
            type: 'string';
            nullable: false;
          };
          rank: {
            type: 'integer';
            nullable: false;
          };
          score: {
            type: 'double';
            nullable: false;
          };
          snippet: {
            type: 'string';
            nullable: true;
          };
          url: {
            type: 'string';
            nullable: true;
          };
        };
        nullable: false;
      };
      nullable: false;
      type: 'array';
    };
    signature: search.Signature;
  };
  apiName: 'search';
  type: 'query';
  version: '1.0.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * Ranked documents for a query across the web and the enabled sibling-app sources.
 */
export const search: search = {
  apiName: 'search',
  type: 'query',
  version: '1.0.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
