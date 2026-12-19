import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createKensakuRuntime } from "./client.mts";
import { FIXED_NOW, fixedClock, seed } from "./fixtures.mts";
import { documentsFromSource, QUERY_TYPES, search, searchHistory, suggestions } from "./functions.mts";

const seeded = () => {
  const runtime = createKensakuRuntime({ now: fixedClock });
  seed(runtime);
  return runtime;
};

const tested = new Set<string>();

describe("Functions", () => {
  it("search(query) ranks indexed documents across sources", () => {
    tested.add("search");
    const r = seeded();
    const hits = search(r, { queryText: "Ontology", now: FIXED_NOW });
    assert.deepEqual(hits.map((h) => h.documentId), ["doc-mail-1", "doc-web-1", "doc-file-1"]);
    assert.equal(hits.length, 3);
    assert.deepEqual(hits.map((h) => h.rank), [1, 2, 3]);
    assert.ok(hits[0]!.score >= hits[1]!.score && hits[1]!.score >= hits[2]!.score);
    assert.deepEqual(search(r, { queryText: "ontology", sourceKinds: ["hozonFile"], now: FIXED_NOW }).map((h) => h.documentId), ["doc-file-1"]);
    assert.deepEqual(search(r, { queryText: "   " }), []);
    assert.equal(search(r, { queryText: "ontology", limit: 1, now: FIXED_NOW }).length, 1);
  });

  it("search matches Japanese words inside unspaced text", () => {
    const r = seeded();
    assert.equal(
      r.run("index-document", { documentId: "doc-ja-1", indexId: "idx-main", sourceId: "src-web", sourceKind: "web", title: "来週の打ち合わせの日程", url: "https://example.org/ja-1", snippet: "打ち合わせは火曜です。" }).ok,
      true,
    );
    const hits = search(r, { queryText: "打ち合わせ", now: FIXED_NOW });
    assert.deepEqual(hits.map((h) => h.documentId), ["doc-ja-1"]);
    assert.equal(hits[0]!.score >= 3, true);
    assert.deepEqual(search(r, { queryText: "水曜", now: FIXED_NOW }), []);
  });

  it("search skips disabled sources and non-indexed documents", () => {
    const r = seeded();
    assert.equal(r.run("update-search-source", { sourceId: "src-mail", enabled: false }).ok, true);
    assert.equal(r.run("update-document", { documentId: "doc-web-1", state: "stale" }).ok, true);
    assert.deepEqual(search(r, { queryText: "ontology", now: FIXED_NOW }).map((h) => h.documentId), ["doc-file-1"]);
  });

  it("suggestions(prefix) completes from history and titles", () => {
    tested.add("suggestions");
    const r = seeded();
    assert.equal(r.run("run-query", { queryId: "q-2", queryText: "ontology review", scope: "apps" }).ok, true);
    const s = suggestions(r, { prefix: "onto" });
    assert.deepEqual(s.slice(0, 2), ["ontology", "ontology review"]);
    assert.ok(s.includes("Ontology basics"));
    assert.ok(!s.includes("Shopping list"));
    assert.deepEqual(suggestions(r, { prefix: "" }), []);
    assert.equal(suggestions(r, { prefix: "o", limit: 1 }).length, 1);
  });

  it("searchHistory returns newest first and honours since/limit", () => {
    tested.add("searchHistory");
    let t = 0;
    const r = createKensakuRuntime({ now: () => new Date(Date.parse(FIXED_NOW) + 1000 * t++).toISOString() });
    seed(r);
    assert.equal(r.run("run-query", { queryId: "q-2", queryText: "garden", scope: "apps" }).ok, true);
    const all = searchHistory(r);
    assert.deepEqual(all.map((e) => e.queryId), ["q-2", "q-1"]);
    assert.deepEqual(searchHistory(r, { limit: 1 }).map((e) => e.queryId), ["q-2"]);
    assert.deepEqual(searchHistory(r, { since: String(all[0]!.searchedAt) }).map((e) => e.queryId), ["q-2"]);
  });

  it("documentsFromSource lists documents referencing one sibling app", () => {
    tested.add("documentsFromSource");
    const r = seeded();
    const files = documentsFromSource(r, { sourceKind: "hozonFile" });
    assert.deepEqual(files.map((d) => d.sourceFileId), ["file-0001"]);
    assert.deepEqual(documentsFromSource(r, { sourceKind: "renrakusakiPerson" }).map((d) => d.sourcePersonId), ["person-0001"]);
  });

  it("every declared query type has a test", () => {
    assert.deepEqual([...tested].sort(), Object.keys(QUERY_TYPES).sort());
  });
});
