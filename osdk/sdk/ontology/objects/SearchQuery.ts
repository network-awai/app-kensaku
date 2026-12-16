import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Document } from './Document.js';
import type { SearchHistory } from './SearchHistory.js';
import type { SearchPath } from './SearchPath.js';
import type { RepositoryAnchor } from './RepositoryAnchor.js';
import type { SekaiShushuDomain } from './SekaiShushuDomain.js';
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

export namespace SearchQuery {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'executionTimeMs'
    | 'filterExpression'
    | 'governanceStatus'
    | 'historyId'
    | 'isCached'
    | 'ontologyVerificationState'
    | 'pathId'
    | 'queryId'
    | 'queryText'
    | 'repositoryAnchorId'
    | 'resultCount'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly canonicalDomain: $SingleLinkAccessor<SekaiShushuDomain>;
    readonly containingHistory: $SingleLinkAccessor<SearchHistory>;
    readonly definingPath: $SingleLinkAccessor<SearchPath>;
    readonly repositoryAnchor: $SingleLinkAccessor<RepositoryAnchor>;
    readonly resultDocuments: Document.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionTimeMs'
     */
    readonly executionTimeMs: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FilterExpression'
     */
    readonly filterExpression: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HistoryId'
     */
    readonly historyId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IsCached'
     */
    readonly isCached: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PathId'
     */
    readonly pathId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'QueryId'
     */
    readonly queryId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'QueryText'
     */
    readonly queryText: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ResultCount'
     */
    readonly resultCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SearchQuery, SearchQuery.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchQuery.Props = keyof SearchQuery.Props,
  > = $Osdk.Instance<SearchQuery, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SearchQuery.Props = keyof SearchQuery.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SearchQuery extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SearchQuery';
  primaryKeyApiName: 'queryId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SearchQuery.ObjectSet;
    props: SearchQuery.Props;
    linksType: SearchQuery.Links;
    strictProps: SearchQuery.StrictProps;
    requiredProps: 'queryId';
    apiName: 'SearchQuery';
    description: 'A user-initiated search query with its text, filters, and execution metadata.';
    displayName: 'Search Query';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      canonicalDomain: $ObjectMetadata.Link<SekaiShushuDomain, false>;
      containingHistory: $ObjectMetadata.Link<SearchHistory, false>;
      definingPath: $ObjectMetadata.Link<SearchPath, false>;
      repositoryAnchor: $ObjectMetadata.Link<RepositoryAnchor, false>;
      resultDocuments: $ObjectMetadata.Link<Document, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'queryId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionTimeMs'
       */
      executionTimeMs: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FilterExpression'
       */
      filterExpression: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HistoryId'
       */
      historyId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsCached'
       */
      isCached: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PathId'
       */
      pathId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'QueryId'
       */
      queryId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'QueryText'
       */
      queryText: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ResultCount'
       */
      resultCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.SearchQuery';
    status: 'ACTIVE';
    titleProperty: 'queryId';
    type: 'object';
    visibility: undefined;
  };
}

export const SearchQuery = {
  type: 'object',
  apiName: 'SearchQuery',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'queryId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SearchQuery',
  },
} satisfies SearchQuery & { internalDoNotUseMetadata: { rid: string } } as SearchQuery;
