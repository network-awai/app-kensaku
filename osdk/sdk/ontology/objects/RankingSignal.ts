import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SearchIndex } from './SearchIndex.js';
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

export namespace RankingSignal {
  export type PropertyKeys =
    'createdAt' | 'enabled' | 'indexId' | 'kind' | 'name' | 'signalId' | 'updatedAt' | 'weight';

  export interface Links {
    readonly searchIndex: $SingleLinkAccessor<SearchIndex>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   description: When the record was created (UTC).
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly enabled: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     */
    readonly indexId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly kind: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly name: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly signalId: $PropType['string'];
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     */
    readonly weight: $PropType['double'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<RankingSignal, RankingSignal.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RankingSignal.Props = keyof RankingSignal.Props,
  > = $Osdk.Instance<RankingSignal, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RankingSignal.Props = keyof RankingSignal.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface RankingSignal extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'RankingSignal';
  primaryKeyApiName: 'signalId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: RankingSignal.ObjectSet;
    props: RankingSignal.Props;
    linksType: RankingSignal.Links;
    strictProps: RankingSignal.StrictProps;
    requiredProps: 'signalId';
    apiName: 'RankingSignal';
    description: 'A weighted signal that contributes to result ranking for one index.';
    displayName: 'Ranking Signal';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      searchIndex: $ObjectMetadata.Link<SearchIndex, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'signalId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   description: When the record was created (UTC).
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      enabled: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      indexId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      kind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      signalId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      weight: $PropertyDef<'double', 'nullable', 'single'>;
    };
    rid: 'ri.RankingSignal';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const RankingSignal = {
  type: 'object',
  apiName: 'RankingSignal',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'signalId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.RankingSignal',
  },
} satisfies RankingSignal & { internalDoNotUseMetadata: { rid: string } } as RankingSignal;
