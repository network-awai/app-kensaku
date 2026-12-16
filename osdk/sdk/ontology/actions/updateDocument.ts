import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Document } from '../objects/Document.js';

export namespace updateDocument {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    contentHash: {
      displayName: 'contentHash';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    contentUpdatedAt: {
      displayName: 'contentUpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Document>;
    };
    snippet: {
      displayName: 'snippet';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    state: {
      displayName: 'state';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    title: {
      displayName: 'title';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Refreshes an indexed document's title, snippet or content hash; marks it stale or indexed.
   */
  export interface Params {
    readonly contentHash?: ActionParam.PrimitiveType<'string'> | null;

    readonly contentUpdatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<Document>;

    readonly snippet?: ActionParam.PrimitiveType<'string'> | null;

    readonly state?: ActionParam.PrimitiveType<'string'> | null;

    readonly title?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Refreshes an indexed document's title, snippet or content hash; marks it stale or indexed.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateDocument.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateDocument.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Refreshes an indexed document's title, snippet or content hash; marks it stale or indexed.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [contentHash]
 * @param {ActionParam.PrimitiveType<"timestamp">} [contentUpdatedAt]
 * @param {ActionParam.ObjectType<Document>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [snippet]
 * @param {ActionParam.PrimitiveType<"string">} [state]
 * @param {ActionParam.PrimitiveType<"string">} [title]
 */
export interface updateDocument extends ActionDefinition<updateDocument.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateDocument';
    description: "Refreshes an indexed document's title, snippet or content hash; marks it stale or indexed.";
    displayName: 'Update Document';
    modifiedEntities: {
      Document: {
        created: false;
        modified: true;
      };
    };
    parameters: updateDocument.ParamsDefinition;
    rid: 'ri.action.update-document';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-document';

    signatures: updateDocument.Signatures;
  };
  apiName: 'updateDocument';
  type: 'action';
  unsanitizedApiName: 'update-document';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateDocument: updateDocument = {
  apiName: 'updateDocument',
  type: 'action',
  unsanitizedApiName: 'update-document',
  osdkMetadata: $osdkMetadata,
};
