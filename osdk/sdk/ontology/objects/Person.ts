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

export namespace Person {
  export type PropertyKeys = 'displayName' | 'personId';

  export interface Links {
    readonly kensakuDocuments: Document.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     */
    readonly displayName: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly personId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Person, Person.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Person.Props = keyof Person.Props,
  > = $Osdk.Instance<Person, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Person.Props = keyof Person.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Person extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Person';
  primaryKeyApiName: 'personId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: Person.ObjectSet;
    props: Person.Props;
    linksType: Person.Links;
    strictProps: Person.StrictProps;
    requiredProps: 'personId';
    apiName: 'Person';
    description: undefined;
    displayName: 'Person';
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
    primaryKeyApiName: 'personId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       */
      displayName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      personId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.Person';
    status: 'ACTIVE';
    titleProperty: 'displayName';
    type: 'object';
    visibility: undefined;
  };
}

export const Person = {
  type: 'object',
  apiName: 'Person',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'personId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.Person',
  },
} satisfies Person & { internalDoNotUseMetadata: { rid: string } } as Person;
