import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace indexDocument {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    contentHash: {
      displayName: 'contentHash';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    contentUpdatedAt: {
      displayName: 'contentUpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    documentId: {
      displayName: 'documentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    indexId: {
      displayName: 'indexId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    language: {
      displayName: 'language';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    mimeType: {
      displayName: 'mimeType';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    snippet: {
      displayName: 'snippet';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceFileId: {
      displayName: 'sourceFileId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceId: {
      displayName: 'sourceId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceKind: {
      displayName: 'sourceKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceMessageId: {
      displayName: 'sourceMessageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceNoteId: {
      displayName: 'sourceNoteId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceObjectPrimaryKey: {
      displayName: 'sourceObjectPrimaryKey';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourcePersonId: {
      displayName: 'sourcePersonId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    title: {
      displayName: 'title';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    url: {
      displayName: 'url';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Adds a web page or a sibling-app object (by reference) to an index.
   */
  export interface Params {
    readonly contentHash?: ActionParam.PrimitiveType<'string'> | null;

    readonly contentUpdatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly documentId: ActionParam.PrimitiveType<'string'>;

    readonly indexId: ActionParam.PrimitiveType<'string'>;

    readonly language?: ActionParam.PrimitiveType<'string'> | null;

    readonly mimeType?: ActionParam.PrimitiveType<'string'> | null;

    readonly snippet?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceFileId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceId: ActionParam.PrimitiveType<'string'>;

    readonly sourceKind: ActionParam.PrimitiveType<'string'>;

    readonly sourceMessageId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceNoteId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceObjectPrimaryKey?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourcePersonId?: ActionParam.PrimitiveType<'string'> | null;

    readonly title: ActionParam.PrimitiveType<'string'>;

    readonly url?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Adds a web page or a sibling-app object (by reference) to an index.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: indexDocument.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<indexDocument.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Adds a web page or a sibling-app object (by reference) to an index.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [contentHash]
 * @param {ActionParam.PrimitiveType<"timestamp">} [contentUpdatedAt]
 * @param {ActionParam.PrimitiveType<"string">} documentId
 * @param {ActionParam.PrimitiveType<"string">} indexId
 * @param {ActionParam.PrimitiveType<"string">} [language]
 * @param {ActionParam.PrimitiveType<"string">} [mimeType]
 * @param {ActionParam.PrimitiveType<"string">} [snippet]
 * @param {ActionParam.PrimitiveType<"string">} [sourceFileId]
 * @param {ActionParam.PrimitiveType<"string">} sourceId
 * @param {ActionParam.PrimitiveType<"string">} sourceKind
 * @param {ActionParam.PrimitiveType<"string">} [sourceMessageId]
 * @param {ActionParam.PrimitiveType<"string">} [sourceNoteId]
 * @param {ActionParam.PrimitiveType<"string">} [sourceObjectPrimaryKey]
 * @param {ActionParam.PrimitiveType<"string">} [sourcePersonId]
 * @param {ActionParam.PrimitiveType<"string">} title
 * @param {ActionParam.PrimitiveType<"string">} [url]
 */
export interface indexDocument extends ActionDefinition<indexDocument.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'indexDocument';
    description: 'Adds a web page or a sibling-app object (by reference) to an index.';
    displayName: 'Index Document';
    modifiedEntities: {
      Document: {
        created: true;
        modified: false;
      };
    };
    parameters: indexDocument.ParamsDefinition;
    rid: 'ri.action.index-document';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'index-document';

    signatures: indexDocument.Signatures;
  };
  apiName: 'indexDocument';
  type: 'action';
  unsanitizedApiName: 'index-document';
  osdkMetadata: typeof $osdkMetadata;
}

export const indexDocument: indexDocument = {
  apiName: 'indexDocument',
  type: 'action',
  unsanitizedApiName: 'index-document',
  osdkMetadata: $osdkMetadata,
};
