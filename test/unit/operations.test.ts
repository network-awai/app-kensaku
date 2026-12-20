import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  A2UI_BASIC_CATALOG_ID,
  A2UI_PROTOCOL_VERSION,
  APP,
  a2UiMappings,
  agUiMappings,
  applyOperation,
  buildA2UiSurface,
  buildA2UiFunctionResultSurface,
  buildAgUiActionRequest,
  buildAgUiStateSnapshot,
  call,
  catalogSummary,
  objectCatalog,
  operations,
  protocolEvidence,
  screens,
} from "../../operations/kensaku.mts";

describe("Kensaku app-local operations module", () => {
  it("keeps the app identity and the ui:// app-body screen contract", () => {
    const tauri = JSON.parse(readFileSync(resolve(process.cwd(), "src-tauri/tauri.conf.json"), "utf8"));
    expect(APP.appId).toBe(tauri.identifier);
    expect(APP.appId).toBe("network.awai.kensaku");
    expect(APP.resourceUri).toBe("ui://network.awai.kensaku/app");
    expect(screens[0].id).toBe("app");
    expect(screens[0].sameAsAppBody).toBe(true);
    expect(screens[0].screenSource).toBe("src/KensakuScreen.tsx");
    expect(protocolEvidence().screens).toEqual([{ id: "app", resourceUri: APP.resourceUri, sameAsAppBody: true }]);
  });

  it("derives every object read and action write from the checked-in ontology", () => {
    const ontology = JSON.parse(readFileSync(resolve(process.cwd(), "osdk/ontology.json"), "utf8"));
    const metadata = JSON.parse(readFileSync(resolve(process.cwd(), "osdk/ontology-metadata.json"), "utf8"));
    expect(catalogSummary.objects).toEqual(["Document", "RankingSignal", "SearchHistory", "SearchIndex", "SearchPath", "SearchQuery"]);
    expect(catalogSummary.actions).toEqual(["create-search-query", "define-search-path", "delete-search-history", "index-document", "update-ranking-signal"]);
    for (const object of objectCatalog) {
      expect(ontology.ontology.objectTypes[object.apiName]).toBeTruthy();
      expect(object.primaryKey).toBe(ontology.ontology.objectTypes[object.apiName].objectType.primaryKeys[0]);
      expect(metadata.objectTypes[object.apiName]).toBeTruthy();
    }
    for (const action of catalogSummary.actions) expect(ontology.ontology.actionTypes[action]).toBeTruthy();
    expect(operations).toHaveLength(11);
    expect(operations.filter((operation) => !operation.readOnly)).toHaveLength(5);
    expect(operations.every((operation) => operation.screen === "app")).toBe(true);
  });

  it("serves read tools through the app's on-device runtime", () => {
    const result = call("document_read", {});
    expect(result.structured.objectType).toBe("Document");
    expect(Array.isArray(result.structured.items)).toBe(true);
    expect(call("search_query_read", { limit: 1 }).text).toMatch(/SearchQuery: \d+ 件/);
  });

  it("refuses writes without explicit operation consent and accepts a valid consented write", () => {
    const denied = applyOperation("create_search_query", { queryText: "打ち合わせ", scope: "apps" });
    expect(denied).toEqual({ ok: false, code: "consent-required" });
    const added = applyOperation("create_search_query", { queryText: "打ち合わせ", scope: "apps" }, { consent: true });
    expect(added.ok).toBe(true);
    expect(added).toMatchObject({ action: "create-search-query", params: { egressPermitted: false } });
    const read = call("search_query_read", {});
    expect(read.structured.count).toBeGreaterThanOrEqual(1);
    expect(read.structured.items.some((row: Record<string, unknown>) => row.queryText === "打ち合わせ")).toBe(true);
  });

  it("implements the shared AG-UI 1.0 event/state/action names", () => {
    expect(agUiMappings.filter((mapping) => mapping.eventName === "STATE_SNAPSHOT")).toHaveLength(6);
    expect(agUiMappings.filter((mapping) => mapping.eventName === "ACTION_REQUEST")).toHaveLength(5);
    expect(agUiMappings.every((mapping) => mapping.mappingStatus === "implemented")).toBe(true);
    const snapshot = buildAgUiStateSnapshot({ SearchQuery: [] }, 123);
    expect(snapshot).toMatchObject({ type: "STATE_SNAPSHOT", timestamp: 123, snapshot: { appId: APP.appId } });
    const action = buildAgUiActionRequest("kensaku_create_search_query", { queryText: "旅行" }, 456);
    expect(action).toMatchObject({ type: "ACTION_REQUEST", timestamp: 456, action: { name: "kensaku_create_search_query" } });
  });

  it("implements the shared A2UI 1.0 List, Button, and Text mappings", () => {
    expect(A2UI_PROTOCOL_VERSION).toBe("1.0");
    expect(A2UI_BASIC_CATALOG_ID).toBe("https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json");
    expect(a2UiMappings.filter((mapping) => mapping.componentType === "List")).toHaveLength(6);
    expect(a2UiMappings.filter((mapping) => mapping.componentType === "Button")).toHaveLength(5);
    const messages = buildA2UiSurface();
    expect(messages.map((message) => Object.keys(message).filter((key) => key !== "version"))).toEqual([["createSurface"], ["updateComponents"]]);
    expect(messages.every((message) => message.version === A2UI_PROTOCOL_VERSION)).toBe(true);
    const components = (messages[1].updateComponents as { components: Array<{ component: string }> }).components;
    expect(components.filter((component) => component.component === "List")).toHaveLength(6);
    expect(components.some((component) => component.component === "Button")).toBe(true);
    expect(buildA2UiFunctionResultSurface("検索結果")).toMatchObject({
      version: A2UI_PROTOCOL_VERSION,
      updateComponents: { components: [{ component: "Text", text: "検索結果" }] },
    });
  });

  it("emits bridge evidence with all operations and no secret material", () => {
    const evidence = protocolEvidence();
    expect(evidence.packageId).toBe("network.awai.kensaku");
    expect(evidence.operationsModule).toBe("operations/kensaku.mts");
    expect(evidence.mcpTools).toHaveLength(11);
    expect(evidence.mcpTools.filter((tool) => tool.readOnly)).toHaveLength(6);
    expect(evidence.mcpTools.filter((tool) => tool.consentRequired)).toHaveLength(5);
    expect(JSON.stringify(evidence)).not.toMatch(/password|token|secret/i);
  });
});
