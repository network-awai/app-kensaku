// Kensaku action effects: derived records and cascades applied in the same
// VALIDATE_AND_EXECUTE transaction as the action itself.
import { search } from "./functions.mts";
import type { ActionEffect, Row, Transaction } from "./runtime.mts";

function dropResultsWhere(tx: Transaction, match: (r: Row) => boolean) {
  for (const r of tx.list("SearchResult").filter(match)) tx.remove("SearchResult", String(r.resultId));
}

function adjustIndexCount(tx: Transaction, indexId: unknown, delta: number) {
  const index = tx.get("SearchIndex", String(indexId));
  if (!index) return;
  tx.put("SearchIndex", { ...index, documentCount: Math.max(0, Number(index.documentCount ?? 0) + delta), updatedAt: tx.now });
}

export const effects: Readonly<Record<string, ActionEffect>> = {
  "index-document": (p, tx, record) => {
    tx.put("Document", { ...record, state: "indexed", indexedAt: tx.now });
    adjustIndexCount(tx, p.indexId, 1);
  },
  "remove-document": (p, tx, record) => {
    dropResultsWhere(tx, (r) => r.documentId === p.documentId);
    adjustIndexCount(tx, record?.indexId, -1);
  },
  "run-query": (p, tx, record) => {
    const queryId = String(p.queryId);
    const pageSize = typeof p.pageSize === "number" ? p.pageSize : 10;
    const sourceKinds =
      p.scope === "web"
        ? ["web"]
        : p.scope === "local"
          ? ["local"]
          : typeof p.sourceKinds === "string" && p.sourceKinds
            ? p.sourceKinds.split(",")
            : p.scope === "apps"
              ? ["otegamiMessage", "hozonFile", "memoNote", "renrakusakiPerson"]
              : [];
    const hits = search(tx, { queryText: String(p.queryText), sourceKinds, limit: pageSize, now: tx.now });
    const resultPageId = `${queryId}:p1`;
    tx.put("ResultPage", {
      resultPageId,
      queryId,
      pageNumber: 1,
      pageSize,
      totalResults: hits.length,
      hasNextPage: false,
      createdAt: tx.now,
      updatedAt: tx.now,
    });
    for (const hit of hits) {
      tx.put("SearchResult", {
        resultId: `${resultPageId}:r${hit.rank}`,
        resultPageId,
        queryId,
        documentId: hit.documentId,
        rank: hit.rank,
        score: hit.score,
        ...(hit.snippet ? { snippet: hit.snippet } : {}),
        createdAt: tx.now,
        updatedAt: tx.now,
      });
    }
    tx.put("SearchQuery", { ...record, state: "completed", resultCount: hits.length, submittedAt: tx.now });
    const history = tx.list("SearchHistory")[0];
    if (history && history.paused !== true) {
      tx.put("SearchHistoryEntry", {
        entryId: `${queryId}:h`,
        historyId: history.historyId,
        queryId,
        queryText: p.queryText,
        scope: p.scope,
        resultCount: hits.length,
        searchedAt: tx.now,
        createdAt: tx.now,
        updatedAt: tx.now,
      });
    }
  },
  "delete-search-query": (p, tx) => {
    for (const page of tx.list("ResultPage").filter((r) => r.queryId === p.queryId)) tx.remove("ResultPage", String(page.resultPageId));
    dropResultsWhere(tx, (r) => r.queryId === p.queryId);
    for (const e of tx.list("SearchHistoryEntry").filter((r) => r.queryId === p.queryId)) tx.remove("SearchHistoryEntry", String(e.entryId));
  },
  "clear-history": (p, tx) => {
    const before = Date.parse(String(p.clearedBefore));
    for (const e of tx.list("SearchHistoryEntry")) {
      if (e.historyId === p.historyId && Date.parse(String(e.searchedAt)) < before) tx.remove("SearchHistoryEntry", String(e.entryId));
    }
  },
  "remove-search-source": (p, tx) => {
    for (const d of tx.list("Document").filter((r) => r.sourceId === p.sourceId)) {
      dropResultsWhere(tx, (r) => r.documentId === d.documentId);
      adjustIndexCount(tx, d.indexId, -1);
      tx.remove("Document", String(d.documentId));
    }
  },
};
