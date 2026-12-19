import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchHistory } from '../objects/SearchHistory.js';

export namespace updateSearchHistory {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchHistory>;
    };
    paused: {
      displayName: 'paused';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    retentionDays: {
      displayName: 'retentionDays';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
  };

  /**
   * Pauses or resumes history and sets the retention.
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<SearchHistory>;

    readonly paused?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly retentionDays?: ActionParam.PrimitiveType<'integer'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Pauses or resumes history and sets the retention.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateSearchHistory.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateSearchHistory.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Pauses or resumes history and sets the retention.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.ObjectType<SearchHistory>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"boolean">} [paused]
 * @param {ActionParam.PrimitiveType<"integer">} [retentionDays]
 */
export interface updateSearchHistory extends ActionDefinition<updateSearchHistory.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateSearchHistory';
    description: 'Pauses or resumes history and sets the retention.';
    displayName: 'Pause or Resume History';
    modifiedEntities: {
      SearchHistory: {
        created: false;
        modified: true;
      };
    };
    parameters: updateSearchHistory.ParamsDefinition;
    rid: 'ri.action.update-search-history';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-search-history';

    signatures: updateSearchHistory.Signatures;
  };
  apiName: 'updateSearchHistory';
  type: 'action';
  unsanitizedApiName: 'update-search-history';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateSearchHistory: updateSearchHistory = {
  apiName: 'updateSearchHistory',
  type: 'action',
  unsanitizedApiName: 'update-search-history',
  osdkMetadata: $osdkMetadata,
};
