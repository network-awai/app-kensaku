import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { VectorStore } from '../objects/VectorStore.js';

export namespace deleteVectorStore {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<VectorStore>;
    };
  };

  /**
   * Deletes a vector store no index uses.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<VectorStore>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Deletes a vector store no index uses.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteVectorStore.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteVectorStore.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Deletes a vector store no index uses.
 * @param {ActionParam.ObjectType<VectorStore>} objectToDeleteParameter
 */
export interface deleteVectorStore extends ActionDefinition<deleteVectorStore.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteVectorStore';
    description: 'Deletes a vector store no index uses.';
    displayName: 'Delete Vector Store';
    modifiedEntities: {};
    parameters: deleteVectorStore.ParamsDefinition;
    rid: 'ri.action.delete-vector-store';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-vector-store';

    signatures: deleteVectorStore.Signatures;
  };
  apiName: 'deleteVectorStore';
  type: 'action';
  unsanitizedApiName: 'delete-vector-store';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteVectorStore: deleteVectorStore = {
  apiName: 'deleteVectorStore',
  type: 'action',
  unsanitizedApiName: 'delete-vector-store',
  osdkMetadata: $osdkMetadata,
};
