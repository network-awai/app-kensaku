import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchQuery } from '../objects/SearchQuery.js';

export namespace deleteSearchQuery {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchQuery>;
    };
  };

  /**
   * Deletes a query with its result pages, results and history entries.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<SearchQuery>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Deletes a query with its result pages, results and history entries.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteSearchQuery.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteSearchQuery.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Deletes a query with its result pages, results and history entries.
 * @param {ActionParam.ObjectType<SearchQuery>} objectToDeleteParameter
 */
export interface deleteSearchQuery extends ActionDefinition<deleteSearchQuery.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteSearchQuery';
    description: 'Deletes a query with its result pages, results and history entries.';
    displayName: 'Delete Query';
    modifiedEntities: {};
    parameters: deleteSearchQuery.ParamsDefinition;
    rid: 'ri.action.delete-search-query';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-search-query';

    signatures: deleteSearchQuery.Signatures;
  };
  apiName: 'deleteSearchQuery';
  type: 'action';
  unsanitizedApiName: 'delete-search-query';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteSearchQuery: deleteSearchQuery = {
  apiName: 'deleteSearchQuery',
  type: 'action',
  unsanitizedApiName: 'delete-search-query',
  osdkMetadata: $osdkMetadata,
};
