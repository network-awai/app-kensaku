import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SearchPath } from '../objects/SearchPath.js';

export namespace updateSearchPath {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    isActive: {
      displayName: 'isActive';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    lastModified: {
      displayName: 'lastModified';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SearchPath>;
    };
    pathExpression: {
      displayName: 'pathExpression';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Turns a search path on or off or edits its expression.
   */
  export interface Params {
    readonly isActive?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly lastModified?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<SearchPath>;

    readonly pathExpression?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Turns a search path on or off or edits its expression.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateSearchPath.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateSearchPath.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Turns a search path on or off or edits its expression.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [isActive]
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastModified]
 * @param {ActionParam.ObjectType<SearchPath>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [pathExpression]
 */
export interface updateSearchPath extends ActionDefinition<updateSearchPath.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateSearchPath';
    description: 'Turns a search path on or off or edits its expression.';
    displayName: 'Activate or Deactivate Search Path';
    modifiedEntities: {
      SearchPath: {
        created: false;
        modified: true;
      };
    };
    parameters: updateSearchPath.ParamsDefinition;
    rid: 'ri.action.update-search-path';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-search-path';

    signatures: updateSearchPath.Signatures;
  };
  apiName: 'updateSearchPath';
  type: 'action';
  unsanitizedApiName: 'update-search-path';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateSearchPath: updateSearchPath = {
  apiName: 'updateSearchPath',
  type: 'action',
  unsanitizedApiName: 'update-search-path',
  osdkMetadata: $osdkMetadata,
};
