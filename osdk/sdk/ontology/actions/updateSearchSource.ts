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

export namespace updateSearchSource {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    displayName: {
      displayName: 'displayName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    enabled: {
      displayName: 'enabled';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    lastSyncedAt: {
      displayName: 'lastSyncedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchSource>;
    };
  };

  /**
   * Renames, enables or disables a source, or records a sync.
   */
  export interface Params {
    readonly displayName?: ActionParam.PrimitiveType<'string'> | null;

    readonly enabled?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly lastSyncedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<SearchSource>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Renames, enables or disables a source, or records a sync.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateSearchSource.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateSearchSource.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Renames, enables or disables a source, or records a sync.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [displayName]
 * @param {ActionParam.PrimitiveType<"boolean">} [enabled]
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastSyncedAt]
 * @param {ActionParam.ObjectType<SearchSource>} objectToModifyParameter
 */
export interface updateSearchSource extends ActionDefinition<updateSearchSource.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateSearchSource';
    description: 'Renames, enables or disables a source, or records a sync.';
    displayName: 'Update Search Source';
    modifiedEntities: {
      SearchSource: {
        created: false;
        modified: true;
      };
    };
    parameters: updateSearchSource.ParamsDefinition;
    rid: 'ri.action.update-search-source';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-search-source';

    signatures: updateSearchSource.Signatures;
  };
  apiName: 'updateSearchSource';
  type: 'action';
  unsanitizedApiName: 'update-search-source';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateSearchSource: updateSearchSource = {
  apiName: 'updateSearchSource',
  type: 'action',
  unsanitizedApiName: 'update-search-source',
  osdkMetadata: $osdkMetadata,
};
