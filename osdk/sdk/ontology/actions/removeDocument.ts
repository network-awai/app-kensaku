import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Document } from '../objects/Document.js';

export namespace removeDocument {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Document>;
    };
  };

  /**
   * Removes a document from its index and drops its results.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<Document>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Removes a document from its index and drops its results.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: removeDocument.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<removeDocument.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Removes a document from its index and drops its results.
 * @param {ActionParam.ObjectType<Document>} objectToDeleteParameter
 */
export interface removeDocument extends ActionDefinition<removeDocument.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'removeDocument';
    description: 'Removes a document from its index and drops its results.';
    displayName: 'Remove Document';
    modifiedEntities: {};
    parameters: removeDocument.ParamsDefinition;
    rid: 'ri.action.remove-document';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'remove-document';

    signatures: removeDocument.Signatures;
  };
  apiName: 'removeDocument';
  type: 'action';
  unsanitizedApiName: 'remove-document';
  osdkMetadata: typeof $osdkMetadata;
}

export const removeDocument: removeDocument = {
  apiName: 'removeDocument',
  type: 'action',
  unsanitizedApiName: 'remove-document',
  osdkMetadata: $osdkMetadata,
};
