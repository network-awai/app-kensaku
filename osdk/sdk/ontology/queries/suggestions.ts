import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/client';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace suggestions {
  export interface Signature {
    /**
     * Completions for a prefix from the user's history and indexed titles.
     */
    (query: suggestions.Parameters): Promise<suggestions.ReturnType>;
  }

  export interface Parameters {
    /**
     *   description: Maximum suggestions (1-20).
     */
    readonly limit: QueryParam.PrimitiveType<'integer'>;

    /**
     *   description: Text typed so far.
     */
    readonly prefix: QueryParam.PrimitiveType<'string'>;
  }

  export type ReturnType = Array<QueryResult.PrimitiveType<'string'>>;
}

/**
 * Completions for a prefix from the user's history and indexed titles.
 */
export interface suggestions extends QueryDefinition<suggestions.Signature>, VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'suggestions';
    description: "Completions for a prefix from the user's history and indexed titles.";
    displayName: 'Suggestions';
    rid: 'ri.function-registry.main.function.network-awai-app-kensaku.suggestions';
    type: 'query';
    version: '1.0.0';
    isFixedVersion: false;
    parameters: {
      /**
       *   description: Maximum suggestions (1-20).
       */
      limit: {
        description: 'Maximum suggestions (1-20).';
        nullable: false;
        type: 'integer';
      };
      /**
       *   description: Text typed so far.
       */
      prefix: {
        description: 'Text typed so far.';
        nullable: false;
        type: 'string';
      };
    };
    output: {
      array: {
        type: 'string';
        nullable: false;
      };
      nullable: false;
      type: 'array';
    };
    signature: suggestions.Signature;
  };
  apiName: 'suggestions';
  type: 'query';
  version: '1.0.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * Completions for a prefix from the user's history and indexed titles.
 */
export const suggestions: suggestions = {
  apiName: 'suggestions',
  type: 'query',
  version: '1.0.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
