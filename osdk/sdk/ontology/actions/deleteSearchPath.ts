import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchPath } from '../objects/SearchPath.js';

export namespace deleteSearchPath {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchPath>;
    };
  };

  /**
   * Deletes a search path no vector store uses.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<SearchPath>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Deletes a search path no vector store uses.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteSearchPath.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteSearchPath.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Deletes a search path no vector store uses.
 * @param {ActionParam.ObjectType<SearchPath>} objectToDeleteParameter
 */
export interface deleteSearchPath extends ActionDefinition<deleteSearchPath.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteSearchPath';
    description: 'Deletes a search path no vector store uses.';
    displayName: 'Delete Search Path';
    modifiedEntities: {};
    parameters: deleteSearchPath.ParamsDefinition;
    rid: 'ri.action.delete-search-path';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-search-path';

    signatures: deleteSearchPath.Signatures;
  };
  apiName: 'deleteSearchPath';
  type: 'action';
  unsanitizedApiName: 'delete-search-path';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteSearchPath: deleteSearchPath = {
  apiName: 'deleteSearchPath',
  type: 'action',
  unsanitizedApiName: 'delete-search-path',
  osdkMetadata: $osdkMetadata,
};
