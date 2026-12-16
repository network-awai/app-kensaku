import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace defineSearchPath {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    compiledAt: {
      displayName: 'CompiledAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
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
    hopCount: {
      displayName: 'HopCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    isWasmBacked: {
      displayName: 'IsWasmBacked';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    pathExpression: {
      displayName: 'PathExpression';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    pathId: {
      displayName: 'PathId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    pathName: {
      displayName: 'PathName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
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
  };

  /**
   * Creates a new search path definition with an aiueos path expression and optional WASM compilation.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly compiledAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly hopCount: ActionParam.PrimitiveType<'integer'>;

    readonly isWasmBacked?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly pathExpression: ActionParam.PrimitiveType<'string'>;

    readonly pathId: ActionParam.PrimitiveType<'string'>;

    readonly pathName: ActionParam.PrimitiveType<'string'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Creates a new search path definition with an aiueos path expression and optional WASM compilation.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: defineSearchPath.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<defineSearchPath.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Creates a new search path definition with an aiueos path expression and optional WASM compilation.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [compiledAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"integer">} hopCount
 * @param {ActionParam.PrimitiveType<"boolean">} [isWasmBacked]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} pathExpression
 * @param {ActionParam.PrimitiveType<"string">} pathId
 * @param {ActionParam.PrimitiveType<"string">} pathName
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface defineSearchPath extends ActionDefinition<defineSearchPath.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'defineSearchPath';
    description: 'Creates a new search path definition with an aiueos path expression and optional WASM compilation.';
    displayName: 'Define Search Path';
    modifiedEntities: {
      SearchPath: {
        created: true;
        modified: false;
      };
    };
    parameters: defineSearchPath.ParamsDefinition;
    rid: 'ri.action.define-search-path';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'define-search-path';

    signatures: defineSearchPath.Signatures;
  };
  apiName: 'defineSearchPath';
  type: 'action';
  unsanitizedApiName: 'define-search-path';
  osdkMetadata: typeof $osdkMetadata;
}

export const defineSearchPath: defineSearchPath = {
  apiName: 'defineSearchPath',
  type: 'action',
  unsanitizedApiName: 'define-search-path',
  osdkMetadata: $osdkMetadata,
};
