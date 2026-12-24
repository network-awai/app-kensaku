import { describe, expect, it } from "vitest";
import { SearchQuery, createSearchQuery } from "@kensaku/osdk";
import { LocalOsdkEngine } from "../../src/osdk/generatedEngine.js";
import metadata from "../../osdk/ontology-metadata.json" with { type: "json" };

const valid = {
  queryId: "q-1", queryText: "awai", filterExpression: "", resultCount: 0,
  createdAt: "2026-12-25T00:00:00.000Z", egressPermitted: false,
  executionMode: "VALIDATE_AND_EXECUTE", governanceStatus: "recorded", validationDigest: "governed",
};
const bad: Array<[string, Record<string, unknown>, string]> = [
  ["a required value is missing", { ...valid, queryId: undefined }, "queryId"],
  ["a required value is null", { ...valid, queryText: null }, "queryText"],
  ["text instead of a number", { ...valid, resultCount: "0" }, "resultCount"],
  ["a fraction instead of an integer", { ...valid, resultCount: 1.5 }, "resultCount"],
  ["text instead of a boolean", { ...valid, egressPermitted: "false" }, "egressPermitted"],
  ["text that is no time", { ...valid, createdAt: "yesterday" }, "createdAt"],
  ["a value outside the allowed list", { ...valid, governanceStatus: "maybe" }, "governanceStatus"],
  ["an optional value of the wrong type", { ...valid, executionTimeMs: "fast" }, "executionTimeMs"],
];
const engine = () => {
  const store = new Map<string, string>();
  return { store, engine: new LocalOsdkEngine({ storageKey: "t", storage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v) } }) };
};

describe("action parameters", () => {
  it.each(bad)("refuses %s, and names it", async (_, params, name) => {
    const { engine: e, store } = engine();
    const client = e.createOsdkClient();
    const checked = await client(createSearchQuery).applyAction(params as never, { $validateOnly: true });
    expect(checked.result).toBe("INVALID");
    expect(Object.keys(checked.parameters)).toEqual([name]);
    // Going straight to the execution must not get past the check either.
    await expect(client(createSearchQuery).applyAction(params as never)).rejects.toThrow();
    expect(e.applyAction("create-search-query", params as never).ok).toBe(false);
    expect(e.list("SearchQuery")).toEqual([]);
    expect(store.size).toBe(0);
  });

  it("accepts and stores a complete query", async () => {
    const { engine: e } = engine();
    const client = e.createOsdkClient();
    expect((await client(createSearchQuery).applyAction(valid, { $validateOnly: true })).result).toBe("VALID");
    await client(createSearchQuery).applyAction(valid);
    expect((await client(SearchQuery).fetchPage()).data.map((row) => row.queryId)).toEqual(["q-1"]);
  });

  it("knows every parameter type the ontology uses", () => {
    const types = new Set(Object.values(metadata.actionTypes).flatMap((a) => Object.values(a.parameters).map((p) => p.dataType.type)));
    expect([...types].sort()).toEqual(["boolean", "double", "integer", "string", "timestamp"]);
  });
});
