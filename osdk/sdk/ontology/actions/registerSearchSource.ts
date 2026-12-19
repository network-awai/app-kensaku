import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerSearchSource {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    displayName: {
      displayName: 'displayName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    enabled: {
      displayName: 'enabled';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    sourceId: {
      displayName: 'sourceId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceKind: {
      displayName: 'sourceKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceObjectTypeApiName: {
      displayName: 'sourceObjectTypeApiName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceOntologyRid: {
      displayName: 'sourceOntologyRid';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceRepo: {
      displayName: 'sourceRepo';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Adds the web or a sibling app's object type as a search source.
   */
  export interface Params {
    readonly displayName: ActionParam.PrimitiveType<'string'>;

    readonly enabled?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly sourceId: ActionParam.PrimitiveType<'string'>;

    readonly sourceKind: ActionParam.PrimitiveType<'string'>;

    readonly sourceObjectTypeApiName?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceOntologyRid?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceRepo?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Adds the web or a sibling app's object type as a search source.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerSearchSource.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerSearchSource.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Adds the web or a sibling app's object type as a search source.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} displayName
 * @param {ActionParam.PrimitiveType<"boolean">} [enabled]
 * @param {ActionParam.PrimitiveType<"string">} sourceId
 * @param {ActionParam.PrimitiveType<"string">} sourceKind
 * @param {ActionParam.PrimitiveType<"string">} [sourceObjectTypeApiName]
 * @param {ActionParam.PrimitiveType<"string">} [sourceOntologyRid]
 * @param {ActionParam.PrimitiveType<"string">} [sourceRepo]
 */
export interface registerSearchSource extends ActionDefinition<registerSearchSource.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerSearchSource';
    description: "Adds the web or a sibling app's object type as a search source.";
    displayName: 'Add Search Source';
    modifiedEntities: {
      SearchSource: {
        created: true;
        modified: false;
      };
    };
    parameters: registerSearchSource.ParamsDefinition;
    rid: 'ri.action.register-search-source';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-search-source';

    signatures: registerSearchSource.Signatures;
  };
  apiName: 'registerSearchSource';
  type: 'action';
  unsanitizedApiName: 'register-search-source';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerSearchSource: registerSearchSource = {
  apiName: 'registerSearchSource',
  type: 'action',
  unsanitizedApiName: 'register-search-source',
  osdkMetadata: $osdkMetadata,
};
