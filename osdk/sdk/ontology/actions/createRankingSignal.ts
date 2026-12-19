import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createRankingSignal {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    enabled: {
      displayName: 'enabled';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    indexId: {
      displayName: 'indexId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    kind: {
      displayName: 'kind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    name: {
      displayName: 'name';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    signalId: {
      displayName: 'signalId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    weight: {
      displayName: 'weight';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
  };

  /**
   * Adds a weighted ranking signal to an index.
   */
  export interface Params {
    readonly enabled?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly indexId: ActionParam.PrimitiveType<'string'>;

    readonly kind: ActionParam.PrimitiveType<'string'>;

    readonly name: ActionParam.PrimitiveType<'string'>;

    readonly signalId: ActionParam.PrimitiveType<'string'>;

    readonly weight: ActionParam.PrimitiveType<'double'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Adds a weighted ranking signal to an index.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createRankingSignal.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createRankingSignal.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Adds a weighted ranking signal to an index.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [enabled]
 * @param {ActionParam.PrimitiveType<"string">} indexId
 * @param {ActionParam.PrimitiveType<"string">} kind
 * @param {ActionParam.PrimitiveType<"string">} name
 * @param {ActionParam.PrimitiveType<"string">} signalId
 * @param {ActionParam.PrimitiveType<"double">} weight
 */
export interface createRankingSignal extends ActionDefinition<createRankingSignal.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createRankingSignal';
    description: 'Adds a weighted ranking signal to an index.';
    displayName: 'Add Ranking Signal';
    modifiedEntities: {
      RankingSignal: {
        created: true;
        modified: false;
      };
    };
    parameters: createRankingSignal.ParamsDefinition;
    rid: 'ri.action.create-ranking-signal';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-ranking-signal';

    signatures: createRankingSignal.Signatures;
  };
  apiName: 'createRankingSignal';
  type: 'action';
  unsanitizedApiName: 'create-ranking-signal';
  osdkMetadata: typeof $osdkMetadata;
}

export const createRankingSignal: createRankingSignal = {
  apiName: 'createRankingSignal',
  type: 'action',
  unsanitizedApiName: 'create-ranking-signal',
  osdkMetadata: $osdkMetadata,
};
