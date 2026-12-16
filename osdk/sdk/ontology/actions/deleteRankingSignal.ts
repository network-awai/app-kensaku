import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { RankingSignal } from '../objects/RankingSignal.js';

export namespace deleteRankingSignal {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<RankingSignal>;
    };
  };

  /**
   * Removes a ranking signal.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<RankingSignal>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Removes a ranking signal.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteRankingSignal.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteRankingSignal.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Removes a ranking signal.
 * @param {ActionParam.ObjectType<RankingSignal>} objectToDeleteParameter
 */
export interface deleteRankingSignal extends ActionDefinition<deleteRankingSignal.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteRankingSignal';
    description: 'Removes a ranking signal.';
    displayName: 'Remove Ranking Signal';
    modifiedEntities: {};
    parameters: deleteRankingSignal.ParamsDefinition;
    rid: 'ri.action.delete-ranking-signal';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-ranking-signal';

    signatures: deleteRankingSignal.Signatures;
  };
  apiName: 'deleteRankingSignal';
  type: 'action';
  unsanitizedApiName: 'delete-ranking-signal';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteRankingSignal: deleteRankingSignal = {
  apiName: 'deleteRankingSignal',
  type: 'action',
  unsanitizedApiName: 'delete-ranking-signal',
  osdkMetadata: $osdkMetadata,
};
