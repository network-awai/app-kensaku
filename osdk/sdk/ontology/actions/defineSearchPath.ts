import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace defineSearchPath {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    entityId: {
      displayName: 'entityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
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
    pathClass: {
      displayName: 'pathClass';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    pathExpression: {
      displayName: 'pathExpression';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Defines a search path. Deprecated (LanceDB / Tonbo) paths are refused.
   */
  export interface Params {
    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly isActive?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly lastModified?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly pathClass: ActionParam.PrimitiveType<'string'>;

    readonly pathExpression: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Defines a search path. Deprecated (LanceDB / Tonbo) paths are refused.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: defineSearchPath.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<defineSearchPath.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Defines a search path. Deprecated (LanceDB / Tonbo) paths are refused.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"boolean">} [isActive]
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastModified]
 * @param {ActionParam.PrimitiveType<"string">} pathClass
 * @param {ActionParam.PrimitiveType<"string">} pathExpression
 */
export interface defineSearchPath extends ActionDefinition<defineSearchPath.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'defineSearchPath';
    description: 'Defines a search path. Deprecated (LanceDB / Tonbo) paths are refused.';
    displayName: 'Define Search Path';
    modifiedEntities: {
      SearchPath: {
        created: true;
        modified: false;
      };
    };
    parameters: defineSearchPath.ParamsDefinition;
    rid: 'ri.action.define-search-path';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'define-search-path';

    signatures: defineSearchPath.Signatures;
  };
  apiName: 'defineSearchPath';
  type: 'action';
  unsanitizedApiName: 'define-search-path';
  osdkMetadata: typeof $osdkMetadata;
}

export const defineSearchPath: defineSearchPath = {
  apiName: 'defineSearchPath',
  type: 'action',
  unsanitizedApiName: 'define-search-path',
  osdkMetadata: $osdkMetadata,
};
