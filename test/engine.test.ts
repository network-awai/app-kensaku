import { describe, expect, it } from "vitest";
import { Document, SearchHistoryEntry, SearchResult, runQuery, search, searchHistory, suggestions } from "@kensaku/osdk";
import { createKensakuEngine } from "../src/osdk/kensaku.js";
import { LOCAL_ORIGIN } from "../src/osdk/localEngine.js";
import { setUp } from "./harness.js";

describe("on-device ontology engine", () => {
  it("serves the generated metadata and never answers outside the ontology", async () => {
    const { engine } = await setUp();
    const meta = await engine.fetch(`${LOCAL_ORIGIN}/api/v2/ontologies/${engine.ontologyRid}/objectTypes/Document/fullMetadata`);
    expect(meta.status).toBe(200);
    expect(((await meta.json()) as { objectType: { primaryKey: string } }).objectType.primaryKey).toBe("documentId");
    expect((await engine.fetch("https://example.org/api/v2/ontologies")).status).toBe(404);
    expect((await engine.fetch(`${LOCAL_ORIGIN}/api/v2/ontologies/other/objectTypes`)).status).toBe(404);
  });

  it("runs a query through VALIDATE_ONLY then VALIDATE_AND_EXECUTE and records history", async () => {
    const { engine, client } = await setUp();
    const v = await client(runQuery).applyAction({ queryId: "q-t1", queryText: "打ち合わせ", scope: "apps" }, { $validateOnly: true });
    expect(v.result).toBe("VALID");
    await client(runQuery).applyAction({ queryId: "q-t1", queryText: "打ち合わせ", scope: "apps" });
    const results = await client(SearchResult).where({ queryId: { $eq: "q-t1" } }).fetchPage();
    expect(results.data.length).toBeGreaterThan(0);
    const history = await client(SearchHistoryEntry).fetchPage();
    expect(history.data.map((h) => h.queryText)).toContain("打ち合わせ");
    const modes = engine.auditLog.filter((a) => a.actionApiName === "run-query").map((a) => a.mode);
    expect(modes).toEqual(expect.arrayContaining(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]));
  });

  it("refuses a web query without KOTOBA-164 consent and runs it after consent", async () => {
    const { engine, client } = await setUp();
    await expect(client(runQuery).applyAction({ queryId: "q-web", queryText: "旅行", scope: "web" })).rejects.toThrow();
    engine.grantConsent("run-query", { scope: "explicit", purpose: "test", recipients: ["web"] });
    await client(runQuery).applyAction({ queryId: "q-web", queryText: "旅行", scope: "web" });
    const q = await client(SearchResult).where({ queryId: { $eq: "q-web" } }).fetchPage();
    expect(q.data.length).toBe(1);
  });

  it("answers every Function through the OSDK client", async () => {
    const { client } = await setUp();
    await client(runQuery).applyAction({ queryId: "q-f", queryText: "旅行", scope: "apps" });
    expect(await client(suggestions).executeFunction({ prefix: "旅", limit: 5 })).toContain("旅行の写真を送ります");
    const hits = await client(search).executeFunction({ queryText: "打ち合わせ", sourceKinds: ["hozonFile"] as never[], limit: 5 });
    expect(hits.map((h) => h.documentId)).toEqual(["doc-file-1"]);
    const hist = await client(searchHistory).executeFunction({ limit: 10 } as never);
    expect(hist.map((h) => h.$primaryKey)).toEqual(["q-f:h"]);
    const { documentsFromSource } = await import("@kensaku/osdk");
    const docs = await client(documentsFromSource).executeFunction({ sourceKind: "memoNote" });
    expect(docs.map((d) => d.$primaryKey).sort()).toEqual(["doc-note-1", "doc-note-2"]);
    const one = await client(Document).fetchOne("doc-note-1");
    expect(one.title).toBe("買い物メモ");
  });

  it("persists to the store and restores on the next start", async () => {
    const { store } = await setUp();
    const again = createKensakuEngine(store);
    expect(again.isEmpty()).toBe(false);
    expect(again.runtime.list("Document").length).toBe(10);
  });

  it("keeps unreadable stored bytes and refuses to write over them", async () => {
    const store = new Map<string, string>([["network.awai.kensaku:ontology", "{broken"]]);
    const kv = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    const engine = createKensakuEngine(kv);
    expect(engine.loadError).toBeTruthy();
    const client = engine.createOsdkClient();
    await expect(client(runQuery).applyAction({ queryId: "q-x", queryText: "a", scope: "apps" })).rejects.toThrow();
    expect(store.get("network.awai.kensaku:ontology")).toBe("{broken");
  });
});
