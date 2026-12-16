import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SearchIndex } from './SearchIndex.js';
import type { SearchResult } from './SearchResult.js';
import type { SearchSource } from './SearchSource.js';
import type { Message } from './Message.js';
import type { File } from './File.js';
import type { Note } from './Note.js';
import type { Person } from './Person.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace Document {
  export type PropertyKeys =
    | 'contentHash'
    | 'contentUpdatedAt'
    | 'createdAt'
    | 'documentId'
    | 'indexedAt'
    | 'indexId'
    | 'language'
    | 'mimeType'
    | 'snippet'
    | 'sourceFileId'
    | 'sourceId'
    | 'sourceKind'
    | 'sourceMessageId'
    | 'sourceNoteId'
    | 'sourceObjectPrimaryKey'
    | 'sourcePersonId'
    | 'state'
    | 'title'
    | 'updatedAt'
    | 'url';

  export interface Links {
    readonly results: SearchResult.ObjectSet;
    readonly searchIndex: $SingleLinkAccessor<SearchIndex>;
    readonly searchSource: $SingleLinkAccessor<SearchSource>;
    readonly sourceFile: $SingleLinkAccessor<File>;
    readonly sourceMessage: $SingleLinkAccessor<Message>;
    readonly sourceNote: $SingleLinkAccessor<Note>;
    readonly sourcePerson: $SingleLinkAccessor<Person>;
  }

  export interface Props {
    /**
     *   property status: active
     */
    readonly contentHash: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly contentUpdatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record was created (UTC).
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly documentId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly indexedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   description: Index the document belongs to.
     */
    readonly indexId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly language: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly mimeType: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly snippet: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: hozon File primary key when sourceKind=hozonFile.
     */
    readonly sourceFileId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: Search source the document came from.
     */
    readonly sourceId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly sourceKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: otegami Message primary key when sourceKind=otegamiMessage.
     */
    readonly sourceMessageId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: memo Note primary key when sourceKind=memoNote.
     */
    readonly sourceNoteId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: Primary key of the referenced object in the source app.
     */
    readonly sourceObjectPrimaryKey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: renrakusaki Person primary key when sourceKind=renrakusakiPerson.
     */
    readonly sourcePersonId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly state: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly title: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly url: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Document, Document.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Document.Props = keyof Document.Props,
  > = $Osdk.Instance<Document, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Document.Props = keyof Document.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Document extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Document';
  primaryKeyApiName: 'documentId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: Document.ObjectSet;
    props: Document.Props;
    linksType: Document.Links;
    strictProps: Document.StrictProps;
    requiredProps: 'documentId';
    apiName: 'Document';
    description: 'An indexed item: a web page or an object from a sibling Awai app referenced through its source.';
    displayName: 'Document';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      results: $ObjectMetadata.Link<SearchResult, true>;
      searchIndex: $ObjectMetadata.Link<SearchIndex, false>;
      searchSource: $ObjectMetadata.Link<SearchSource, false>;
      sourceFile: $ObjectMetadata.Link<File, false>;
      sourceMessage: $ObjectMetadata.Link<Message, false>;
      sourceNote: $ObjectMetadata.Link<Note, false>;
      sourcePerson: $ObjectMetadata.Link<Person, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'documentId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       */
      contentHash: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      contentUpdatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record was created (UTC).
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      documentId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      indexedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: Index the document belongs to.
       */
      indexId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      language: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      mimeType: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      snippet: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: hozon File primary key when sourceKind=hozonFile.
       */
      sourceFileId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: Search source the document came from.
       */
      sourceId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      sourceKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: otegami Message primary key when sourceKind=otegamiMessage.
       */
      sourceMessageId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: memo Note primary key when sourceKind=memoNote.
       */
      sourceNoteId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: Primary key of the referenced object in the source app.
       */
      sourceObjectPrimaryKey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: renrakusaki Person primary key when sourceKind=renrakusakiPerson.
       */
      sourcePersonId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      state: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      title: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      url: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.Document';
    status: 'ACTIVE';
    titleProperty: 'title';
    type: 'object';
    visibility: undefined;
  };
}

export const Document = {
  type: 'object',
  apiName: 'Document',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'documentId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.Document',
  },
} satisfies Document & { internalDoNotUseMetadata: { rid: string } } as Document;
