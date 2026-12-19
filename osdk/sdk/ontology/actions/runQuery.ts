import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace runQuery {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    language: {
      displayName: 'language';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    pageSize: {
      displayName: 'pageSize';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    queryId: {
      displayName: 'queryId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    queryText: {
      displayName: 'queryText';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    scope: {
      displayName: 'scope';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceKinds: {
      displayName: 'sourceKinds';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Runs a search and records the result page and, unless paused, a history entry.
   */
  export interface Params {
    readonly language?: ActionParam.PrimitiveType<'string'> | null;

    readonly pageSize?: ActionParam.PrimitiveType<'integer'> | null;

    readonly queryId: ActionParam.PrimitiveType<'string'>;

    readonly queryText: ActionParam.PrimitiveType<'string'>;

    readonly scope: ActionParam.PrimitiveType<'string'>;

    readonly sourceKinds?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Runs a search and records the result page and, unless paused, a history entry.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: runQuery.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<runQuery.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Runs a search and records the result page and, unless paused, a history entry.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [language]
 * @param {ActionParam.PrimitiveType<"integer">} [pageSize]
 * @param {ActionParam.PrimitiveType<"string">} queryId
 * @param {ActionParam.PrimitiveType<"string">} queryText
 * @param {ActionParam.PrimitiveType<"string">} scope
 * @param {ActionParam.PrimitiveType<"string">} [sourceKinds]
 */
export interface runQuery extends ActionDefinition<runQuery.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'runQuery';
    description: 'Runs a search and records the result page and, unless paused, a history entry.';
    displayName: 'Run Query';
    modifiedEntities: {
      SearchQuery: {
        created: true;
        modified: false;
      };
    };
    parameters: runQuery.ParamsDefinition;
    rid: 'ri.action.run-query';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'run-query';

    signatures: runQuery.Signatures;
  };
  apiName: 'runQuery';
  type: 'action';
  unsanitizedApiName: 'run-query';
  osdkMetadata: typeof $osdkMetadata;
}

export const runQuery: runQuery = {
  apiName: 'runQuery',
  type: 'action',
  unsanitizedApiName: 'run-query',
  osdkMetadata: $osdkMetadata,
};
