import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchHistoryEntry } from '../objects/SearchHistoryEntry.js';

export namespace deleteHistoryEntry {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchHistoryEntry>;
    };
  };

  /**
   * Deletes one query from the search history.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<SearchHistoryEntry>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Deletes one query from the search history.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteHistoryEntry.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteHistoryEntry.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Deletes one query from the search history.
 * @param {ActionParam.ObjectType<SearchHistoryEntry>} objectToDeleteParameter
 */
export interface deleteHistoryEntry extends ActionDefinition<deleteHistoryEntry.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteHistoryEntry';
    description: 'Deletes one query from the search history.';
    displayName: 'Delete History Entry';
    modifiedEntities: {};
    parameters: deleteHistoryEntry.ParamsDefinition;
    rid: 'ri.action.delete-history-entry';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-history-entry';

    signatures: deleteHistoryEntry.Signatures;
  };
  apiName: 'deleteHistoryEntry';
  type: 'action';
  unsanitizedApiName: 'delete-history-entry';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteHistoryEntry: deleteHistoryEntry = {
  apiName: 'deleteHistoryEntry',
  type: 'action',
  unsanitizedApiName: 'delete-history-entry',
  osdkMetadata: $osdkMetadata,
};
