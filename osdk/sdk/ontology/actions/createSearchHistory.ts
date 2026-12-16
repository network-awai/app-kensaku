import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createSearchHistory {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    historyId: {
      displayName: 'historyId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    paused: {
      displayName: 'paused';
      multiplicity: false;
      nullable: false;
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
   * Creates the user's search history settings.
   */
  export interface Params {
    readonly historyId: ActionParam.PrimitiveType<'string'>;

    readonly paused: ActionParam.PrimitiveType<'boolean'>;

    readonly retentionDays?: ActionParam.PrimitiveType<'integer'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Creates the user's search history settings.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createSearchHistory.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createSearchHistory.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Creates the user's search history settings.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} historyId
 * @param {ActionParam.PrimitiveType<"boolean">} paused
 * @param {ActionParam.PrimitiveType<"integer">} [retentionDays]
 */
export interface createSearchHistory extends ActionDefinition<createSearchHistory.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createSearchHistory';
    description: "Creates the user's search history settings.";
    displayName: 'Create Search History';
    modifiedEntities: {
      SearchHistory: {
        created: true;
        modified: false;
      };
    };
    parameters: createSearchHistory.ParamsDefinition;
    rid: 'ri.action.create-search-history';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-search-history';

    signatures: createSearchHistory.Signatures;
  };
  apiName: 'createSearchHistory';
  type: 'action';
  unsanitizedApiName: 'create-search-history';
  osdkMetadata: typeof $osdkMetadata;
}

export const createSearchHistory: createSearchHistory = {
  apiName: 'createSearchHistory',
  type: 'action',
  unsanitizedApiName: 'create-search-history',
  osdkMetadata: $osdkMetadata,
};
