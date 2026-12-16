import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/client';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Document } from '../objects/Document.js';

export namespace documentsFromSource {
  export interface Signature {
    /**
     * Indexed documents that reference one sibling app's object type (e.g. every hozon File).
     */
    (query: documentsFromSource.Parameters): Promise<documentsFromSource.ReturnType>;
  }

  export interface Parameters {
    /**
     *   description: One of the search source kinds.
     */
    readonly sourceKind: QueryParam.PrimitiveType<'string'>;
  }

  export type ReturnType = Array<QueryResult.ObjectType<Document>>;
}

/**
 * Indexed documents that reference one sibling app's object type (e.g. every hozon File).
 */
export interface documentsFromSource
  extends QueryDefinition<documentsFromSource.Signature>, VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'documentsFromSource';
    description: "Indexed documents that reference one sibling app's object type (e.g. every hozon File).";
    displayName: 'Documents From Source';
    rid: 'ri.function-registry.main.function.network-awai-app-kensaku.documentsFromSource';
    type: 'query';
    version: '1.0.0';
    isFixedVersion: false;
    parameters: {
      /**
       *   description: One of the search source kinds.
       */
      sourceKind: {
        description: 'One of the search source kinds.';
        nullable: false;
        type: 'string';
      };
    };
    output: {
      array: {
        type: 'object';
        object: 'Document';
        nullable: false;
      };
      nullable: false;
      type: 'array';
    };
    signature: documentsFromSource.Signature;
  };
  apiName: 'documentsFromSource';
  type: 'query';
  version: '1.0.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * Indexed documents that reference one sibling app's object type (e.g. every hozon File).
 */
export const documentsFromSource: documentsFromSource = {
  apiName: 'documentsFromSource',
  type: 'query',
  version: '1.0.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
