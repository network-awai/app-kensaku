import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createSearchQuery {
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
    executionTimeMs: {
      displayName: 'ExecutionTimeMs';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    filterExpression: {
      displayName: 'FilterExpression';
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
    historyId: {
      displayName: 'HistoryId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    isCached: {
      displayName: 'IsCached';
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
    pathId: {
      displayName: 'PathId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    queryId: {
      displayName: 'QueryId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    queryText: {
      displayName: 'QueryText';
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
    resultCount: {
      displayName: 'ResultCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
   * Creates a new search query record with the provided text and optional filters.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionTimeMs?: ActionParam.PrimitiveType<'double'> | null;

    readonly filterExpression: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly historyId?: ActionParam.PrimitiveType<'string'> | null;

    readonly isCached?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly pathId?: ActionParam.PrimitiveType<'string'> | null;

    readonly queryId: ActionParam.PrimitiveType<'string'>;

    readonly queryText: ActionParam.PrimitiveType<'string'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly resultCount: ActionParam.PrimitiveType<'integer'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Creates a new search query record with the provided text and optional filters.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createSearchQuery.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createSearchQuery.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Creates a new search query record with the provided text and optional filters.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"double">} [executionTimeMs]
 * @param {ActionParam.PrimitiveType<"string">} filterExpression
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [historyId]
 * @param {ActionParam.PrimitiveType<"boolean">} [isCached]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [pathId]
 * @param {ActionParam.PrimitiveType<"string">} queryId
 * @param {ActionParam.PrimitiveType<"string">} queryText
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"integer">} resultCount
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface createSearchQuery extends ActionDefinition<createSearchQuery.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createSearchQuery';
    description: 'Creates a new search query record with the provided text and optional filters.';
    displayName: 'Create Search Query';
    modifiedEntities: {
      SearchQuery: {
        created: true;
        modified: false;
      };
    };
    parameters: createSearchQuery.ParamsDefinition;
    rid: 'ri.action.create-search-query';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-search-query';

    signatures: createSearchQuery.Signatures;
  };
  apiName: 'createSearchQuery';
  type: 'action';
  unsanitizedApiName: 'create-search-query';
  osdkMetadata: typeof $osdkMetadata;
}

export const createSearchQuery: createSearchQuery = {
  apiName: 'createSearchQuery',
  type: 'action',
  unsanitizedApiName: 'create-search-query',
  osdkMetadata: $osdkMetadata,
};
