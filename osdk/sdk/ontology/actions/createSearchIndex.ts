import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createSearchIndex {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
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
    vectorStoreId: {
      displayName: 'vectorStoreId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Creates an index; vector and hybrid indexes need a ready vector store.
   */
  export interface Params {
    readonly indexId: ActionParam.PrimitiveType<'string'>;

    readonly kind: ActionParam.PrimitiveType<'string'>;

    readonly name: ActionParam.PrimitiveType<'string'>;

    readonly vectorStoreId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Creates an index; vector and hybrid indexes need a ready vector store.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createSearchIndex.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createSearchIndex.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Creates an index; vector and hybrid indexes need a ready vector store.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} indexId
 * @param {ActionParam.PrimitiveType<"string">} kind
 * @param {ActionParam.PrimitiveType<"string">} name
 * @param {ActionParam.PrimitiveType<"string">} [vectorStoreId]
 */
export interface createSearchIndex extends ActionDefinition<createSearchIndex.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createSearchIndex';
    description: 'Creates an index; vector and hybrid indexes need a ready vector store.';
    displayName: 'Create Index';
    modifiedEntities: {
      SearchIndex: {
        created: true;
        modified: false;
      };
    };
    parameters: createSearchIndex.ParamsDefinition;
    rid: 'ri.action.create-search-index';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-search-index';

    signatures: createSearchIndex.Signatures;
  };
  apiName: 'createSearchIndex';
  type: 'action';
  unsanitizedApiName: 'create-search-index';
  osdkMetadata: typeof $osdkMetadata;
}

export const createSearchIndex: createSearchIndex = {
  apiName: 'createSearchIndex',
  type: 'action',
  unsanitizedApiName: 'create-search-index',
  osdkMetadata: $osdkMetadata,
};
