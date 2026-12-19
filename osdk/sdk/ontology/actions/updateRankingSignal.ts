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

export namespace updateRankingSignal {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    enabled: {
      displayName: 'enabled';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<RankingSignal>;
    };
    weight: {
      displayName: 'weight';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
  };

  /**
   * Changes a signal's weight or turns it on or off.
   */
  export interface Params {
    readonly enabled?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<RankingSignal>;

    readonly weight?: ActionParam.PrimitiveType<'double'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Changes a signal's weight or turns it on or off.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateRankingSignal.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateRankingSignal.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Changes a signal's weight or turns it on or off.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [enabled]
 * @param {ActionParam.ObjectType<RankingSignal>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"double">} [weight]
 */
export interface updateRankingSignal extends ActionDefinition<updateRankingSignal.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateRankingSignal';
    description: "Changes a signal's weight or turns it on or off.";
    displayName: 'Tune Ranking Signal';
    modifiedEntities: {
      RankingSignal: {
        created: false;
        modified: true;
      };
    };
    parameters: updateRankingSignal.ParamsDefinition;
    rid: 'ri.action.update-ranking-signal';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-ranking-signal';

    signatures: updateRankingSignal.Signatures;
  };
  apiName: 'updateRankingSignal';
  type: 'action';
  unsanitizedApiName: 'update-ranking-signal';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateRankingSignal: updateRankingSignal = {
  apiName: 'updateRankingSignal',
  type: 'action',
  unsanitizedApiName: 'update-ranking-signal',
  osdkMetadata: $osdkMetadata,
};
