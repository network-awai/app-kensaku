import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { VectorStore } from '../objects/VectorStore.js';

export namespace reindexVectorStore {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    documentCount: {
      displayName: 'documentCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    lastIndexedAt: {
      displayName: 'lastIndexedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<VectorStore>;
    };
    state: {
      displayName: 'state';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Marks a vector store as reindexing or ready and records the document count.
   */
  export interface Params {
    readonly documentCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly lastIndexedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<VectorStore>;

    readonly state: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Marks a vector store as reindexing or ready and records the document count.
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
 * Marks a vector store as reindexing or ready and records the document count.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [documentCount]
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastIndexedAt]
 * @param {ActionParam.ObjectType<VectorStore>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} state
 */
export interface reindexVectorStore extends ActionDefinition<reindexVectorStore.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'reindexVectorStore';
    description: 'Marks a vector store as reindexing or ready and records the document count.';
    displayName: 'Reindex Vector Store';
    modifiedEntities: {
      VectorStore: {
        created: false;
        modified: true;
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
