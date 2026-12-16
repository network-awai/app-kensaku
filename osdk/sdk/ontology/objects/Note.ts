import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Document } from './Document.js';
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

export namespace Note {
  export type PropertyKeys = 'noteId' | 'title';

  export interface Links {
    readonly kensakuDocuments: Document.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     */
    readonly noteId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly title: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Note, Note.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Note.Props = keyof Note.Props,
  > = $Osdk.Instance<Note, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Note.Props = keyof Note.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Note extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Note';
  primaryKeyApiName: 'noteId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: Note.ObjectSet;
    props: Note.Props;
    linksType: Note.Links;
    strictProps: Note.StrictProps;
    requiredProps: 'noteId';
    apiName: 'Note';
    description: undefined;
    displayName: 'Note';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      kensakuDocuments: $ObjectMetadata.Link<Document, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'noteId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       */
      noteId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      title: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.Note';
    status: 'ACTIVE';
    titleProperty: 'title';
    type: 'object';
    visibility: undefined;
  };
}

export const Note = {
  type: 'object',
  apiName: 'Note',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'noteId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.Note',
  },
} satisfies Note & { internalDoNotUseMetadata: { rid: string } } as Note;
