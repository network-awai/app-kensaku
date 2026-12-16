import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchHistory } from '../objects/SearchHistory.js';

export namespace clearHistory {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    clearedBefore: {
      displayName: 'clearedBefore';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchHistory>;
    };
  };

  /**
   * Deletes every history entry searched before clearedBefore.
   */
  export interface Params {
    readonly clearedBefore: ActionParam.PrimitiveType<'timestamp'>;

    readonly objectToModifyParameter: ActionParam.ObjectType<SearchHistory>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Deletes every history entry searched before clearedBefore.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: clearHistory.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<clearHistory.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Deletes every history entry searched before clearedBefore.
 * @param {ActionParam.PrimitiveType<"timestamp">} clearedBefore
 * @param {ActionParam.ObjectType<SearchHistory>} objectToModifyParameter
 */
export interface clearHistory extends ActionDefinition<clearHistory.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'clearHistory';
    description: 'Deletes every history entry searched before clearedBefore.';
    displayName: 'Clear History';
    modifiedEntities: {
      SearchHistory: {
        created: false;
        modified: true;
      };
    };
    parameters: clearHistory.ParamsDefinition;
    rid: 'ri.action.clear-history';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'clear-history';

    signatures: clearHistory.Signatures;
  };
  apiName: 'clearHistory';
  type: 'action';
  unsanitizedApiName: 'clear-history';
  osdkMetadata: typeof $osdkMetadata;
}

export const clearHistory: clearHistory = {
  apiName: 'clearHistory',
  type: 'action',
  unsanitizedApiName: 'clear-history',
  osdkMetadata: $osdkMetadata,
};
