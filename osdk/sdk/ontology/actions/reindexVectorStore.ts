import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace reindexVectorStore {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    dimensionCount: {
      displayName: 'DimensionCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    documentCount: {
      displayName: 'DocumentCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
    lastIndexedAt: {
      displayName: 'LastIndexedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    storeName: {
      displayName: 'StoreName';
      multiplicity: false;
      nullable: false;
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
   * Triggers a full reindexing of the vector store documents.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly dimensionCount: ActionParam.PrimitiveType<'integer'>;

    readonly documentCount: ActionParam.PrimitiveType<'integer'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly lastIndexedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly storeName: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Triggers a full reindexing of the vector store documents.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: reindexVectorStore.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<reindexVectorStore.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Triggers a full reindexing of the vector store documents.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"integer">} dimensionCount
 * @param {ActionParam.PrimitiveType<"integer">} documentCount
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastIndexedAt]
 * @param {ActionParam.PrimitiveType<"string">} storeName
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface reindexVectorStore extends ActionDefinition<reindexVectorStore.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'reindexVectorStore';
    description: 'Triggers a full reindexing of the vector store documents.';
    displayName: 'Reindex Vector Store';
    modifiedEntities: {
      VectorStore: {
        created: true;
        modified: false;
      };
    };
    parameters: reindexVectorStore.ParamsDefinition;
    rid: 'ri.action.reindex-vector-store';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'reindex-vector-store';

    signatures: reindexVectorStore.Signatures;
  };
  apiName: 'reindexVectorStore';
  type: 'action';
  unsanitizedApiName: 'reindex-vector-store';
  osdkMetadata: typeof $osdkMetadata;
}

export const reindexVectorStore: reindexVectorStore = {
  apiName: 'reindexVectorStore',
  type: 'action',
  unsanitizedApiName: 'reindex-vector-store',
  osdkMetadata: $osdkMetadata,
};
