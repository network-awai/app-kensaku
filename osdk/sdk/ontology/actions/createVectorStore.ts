import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createVectorStore {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    dimensionCount: {
      displayName: 'dimensionCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    entityId: {
      displayName: 'entityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    searchPathId: {
      displayName: 'searchPathId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    storeName: {
      displayName: 'storeName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Registers a vector store.
   */
  export interface Params {
    readonly dimensionCount: ActionParam.PrimitiveType<'integer'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly searchPathId?: ActionParam.PrimitiveType<'string'> | null;

    readonly storeName: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Registers a vector store.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createVectorStore.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createVectorStore.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Registers a vector store.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} dimensionCount
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} [searchPathId]
 * @param {ActionParam.PrimitiveType<"string">} storeName
 */
export interface createVectorStore extends ActionDefinition<createVectorStore.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createVectorStore';
    description: 'Registers a vector store.';
    displayName: 'Create Vector Store';
    modifiedEntities: {
      VectorStore: {
        created: true;
        modified: false;
      };
    };
    parameters: createVectorStore.ParamsDefinition;
    rid: 'ri.action.create-vector-store';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-vector-store';

    signatures: createVectorStore.Signatures;
  };
  apiName: 'createVectorStore';
  type: 'action';
  unsanitizedApiName: 'create-vector-store';
  osdkMetadata: typeof $osdkMetadata;
}

export const createVectorStore: createVectorStore = {
  apiName: 'createVectorStore',
  type: 'action',
  unsanitizedApiName: 'create-vector-store',
  osdkMetadata: $osdkMetadata,
};
