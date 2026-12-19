<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# network-awai/app-kensaku — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.network-awai-app-kensaku-v1`
- **Display Name**: Kensaku Search Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `kensakuSearchOntologyToRepositoryAnchor` -> `gov.RepositoryAnchor`, `kensakuSearchOntologyToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 2 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `SearchQuery` (PK: `queryId`) — A user-initiated search query with its text, filters, and execution metadata.
- `Document` (PK: `documentId`) — An indexed document or artifact available for retrieval through the search system.
- `SearchIndex` (PK: `indexId`) — A configured search index that maps documents to searchable representations.
- `RankingSignal` (PK: `signalId`) — A signal used to adjust document ranking within search results.
- `SearchHistory` (PK: `historyId`) — A persistent record of search sessions and their associated history entries.
- `SearchPath` (PK: `pathId`) — A named, reusable search path definition that encodes traversal logic through the aiueos search graph.
