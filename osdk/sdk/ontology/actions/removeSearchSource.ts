import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchSource } from '../objects/SearchSource.js';

export namespace removeSearchSource {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchSource>;
    };
  };

  /**
   * Removes a source and the documents indexed from it.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<SearchSource>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Removes a source and the documents indexed from it.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: removeSearchSource.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<removeSearchSource.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Removes a source and the documents indexed from it.
 * @param {ActionParam.ObjectType<SearchSource>} objectToDeleteParameter
 */
export interface removeSearchSource extends ActionDefinition<removeSearchSource.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'removeSearchSource';
    description: 'Removes a source and the documents indexed from it.';
    displayName: 'Remove Search Source';
    modifiedEntities: {};
    parameters: removeSearchSource.ParamsDefinition;
    rid: 'ri.action.remove-search-source';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'remove-search-source';

    signatures: removeSearchSource.Signatures;
  };
  apiName: 'removeSearchSource';
  type: 'action';
  unsanitizedApiName: 'remove-search-source';
  osdkMetadata: typeof $osdkMetadata;
}

export const removeSearchSource: removeSearchSource = {
  apiName: 'removeSearchSource',
  type: 'action',
  unsanitizedApiName: 'remove-search-source',
  osdkMetadata: $osdkMetadata,
};
