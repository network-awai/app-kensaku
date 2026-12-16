import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchIndex } from '../objects/SearchIndex.js';

export namespace updateSearchIndex {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    lastBuiltAt: {
      displayName: 'lastBuiltAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    name: {
      displayName: 'name';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchIndex>;
    };
    state: {
      displayName: 'state';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Renames an index or changes its state (building, ready, degraded).
   */
  export interface Params {
    readonly lastBuiltAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly name?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<SearchIndex>;

    readonly state?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Renames an index or changes its state (building, ready, degraded).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateSearchIndex.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateSearchIndex.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Renames an index or changes its state (building, ready, degraded).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastBuiltAt]
 * @param {ActionParam.PrimitiveType<"string">} [name]
 * @param {ActionParam.ObjectType<SearchIndex>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [state]
 */
export interface updateSearchIndex extends ActionDefinition<updateSearchIndex.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateSearchIndex';
    description: 'Renames an index or changes its state (building, ready, degraded).';
    displayName: 'Update Index';
    modifiedEntities: {
      SearchIndex: {
        created: false;
        modified: true;
      };
    };
    parameters: updateSearchIndex.ParamsDefinition;
    rid: 'ri.action.update-search-index';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-search-index';

    signatures: updateSearchIndex.Signatures;
  };
  apiName: 'updateSearchIndex';
  type: 'action';
  unsanitizedApiName: 'update-search-index';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateSearchIndex: updateSearchIndex = {
  apiName: 'updateSearchIndex',
  type: 'action',
  unsanitizedApiName: 'update-search-index',
  osdkMetadata: $osdkMetadata,
};
