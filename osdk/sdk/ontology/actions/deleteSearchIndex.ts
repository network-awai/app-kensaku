import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchIndex } from '../objects/SearchIndex.js';

export namespace deleteSearchIndex {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchIndex>;
    };
  };

  /**
   * Deletes an empty index.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<SearchIndex>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Deletes an empty index.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteSearchIndex.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteSearchIndex.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Deletes an empty index.
 * @param {ActionParam.ObjectType<SearchIndex>} objectToDeleteParameter
 */
export interface deleteSearchIndex extends ActionDefinition<deleteSearchIndex.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteSearchIndex';
    description: 'Deletes an empty index.';
    displayName: 'Delete Index';
    modifiedEntities: {};
    parameters: deleteSearchIndex.ParamsDefinition;
    rid: 'ri.action.delete-search-index';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-search-index';

    signatures: deleteSearchIndex.Signatures;
  };
  apiName: 'deleteSearchIndex';
  type: 'action';
  unsanitizedApiName: 'delete-search-index';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteSearchIndex: deleteSearchIndex = {
  apiName: 'deleteSearchIndex',
  type: 'action',
  unsanitizedApiName: 'delete-search-index',
  osdkMetadata: $osdkMetadata,
};
