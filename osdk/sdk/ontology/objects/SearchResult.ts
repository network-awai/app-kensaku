import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ResultPage } from './ResultPage.js';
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

export namespace SearchResult {
  export type PropertyKeys =
    'createdAt' | 'documentId' | 'queryId' | 'rank' | 'resultId' | 'resultPageId' | 'score' | 'snippet' | 'updatedAt';

  export interface Links {
    readonly document: $SingleLinkAccessor<Document>;
    readonly resultPage: $SingleLinkAccessor<ResultPage>;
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
    readonly documentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly queryId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly rank: $PropType['integer'] | undefined;
    /**
     *   property status: active
     */
    readonly resultId: $PropType['string'];
    /**
     *   property status: active
     */
    readonly resultPageId: $PropType['string'] | undefined;
    /**
     *   property status: active
     */
    readonly score: $PropType['double'] | undefined;
    /**
     *   property status: active
     */
    readonly snippet: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   description: When the record last changed (UTC).
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SearchResult, SearchResult.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchResult.Props = keyof SearchResult.Props,
  > = $Osdk.Instance<SearchResult, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchResult.Props = keyof SearchResult.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SearchResult extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SearchResult';
  primaryKeyApiName: 'resultId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SearchResult.ObjectSet;
    props: SearchResult.Props;
    linksType: SearchResult.Links;
    strictProps: SearchResult.StrictProps;
    requiredProps: 'resultId';
    apiName: 'SearchResult';
    description: 'A document shown at a rank on a result page, with its score and snippet.';
    displayName: 'Result';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      document: $ObjectMetadata.Link<Document, false>;
      resultPage: $ObjectMetadata.Link<ResultPage, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'resultId';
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
      documentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      queryId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      rank: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      resultId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       */
      resultPageId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      score: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       */
      snippet: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   description: When the record last changed (UTC).
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.SearchResult';
    status: 'ACTIVE';
    titleProperty: 'resultId';
    type: 'object';
    visibility: undefined;
  };
}

export const SearchResult = {
  type: 'object',
  apiName: 'SearchResult',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'resultId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SearchResult',
  },
} satisfies SearchResult & { internalDoNotUseMetadata: { rid: string } } as SearchResult;
