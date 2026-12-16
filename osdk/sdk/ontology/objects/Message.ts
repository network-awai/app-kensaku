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

export namespace Message {
  export type PropertyKeys = 'messageId' | 'subject';

  export interface Links {
    readonly kensakuDocuments: Document.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     */
    readonly messageId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly subject: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Message, Message.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Message.Props = keyof Message.Props,
  > = $Osdk.Instance<Message, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Message.Props = keyof Message.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Message extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Message';
  primaryKeyApiName: 'messageId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: Message.ObjectSet;
    props: Message.Props;
    linksType: Message.Links;
    strictProps: Message.StrictProps;
    requiredProps: 'messageId';
    apiName: 'Message';
    description: undefined;
    displayName: 'Message';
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
    primaryKeyApiName: 'messageId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       */
      messageId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      subject: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.Message';
    status: 'ACTIVE';
    titleProperty: 'subject';
    type: 'object';
    visibility: undefined;
  };
}

export const Message = {
  type: 'object',
  apiName: 'Message',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'messageId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.Message',
  },
} satisfies Message & { internalDoNotUseMetadata: { rid: string } } as Message;
