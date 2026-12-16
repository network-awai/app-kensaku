import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace updateRankingSignal {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isActive: {
      displayName: 'IsActive';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    signalId: {
      displayName: 'SignalId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    signalType: {
      displayName: 'SignalType';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    targetDocumentId: {
      displayName: 'TargetDocumentId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    weight: {
      displayName: 'Weight';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
  };

  /**
   * Updates the weight or activation state of an existing ranking signal.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isActive: ActionParam.PrimitiveType<'boolean'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly signalId: ActionParam.PrimitiveType<'string'>;

    readonly signalType: ActionParam.PrimitiveType<'string'>;

    readonly targetDocumentId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly weight: ActionParam.PrimitiveType<'double'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Updates the weight or activation state of an existing ranking signal.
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
 * Updates the weight or activation state of an existing ranking signal.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} isActive
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} signalId
 * @param {ActionParam.PrimitiveType<"string">} signalType
 * @param {ActionParam.PrimitiveType<"string">} [targetDocumentId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"double">} weight
 */
export interface updateRankingSignal extends ActionDefinition<updateRankingSignal.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateRankingSignal';
    description: 'Updates the weight or activation state of an existing ranking signal.';
    displayName: 'Update Ranking Signal';
    modifiedEntities: {
      RankingSignal: {
        created: true;
        modified: false;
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
