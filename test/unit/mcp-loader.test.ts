// Loads Kensaku's operations module dynamically in the same shape as
// awai-os packages/itonami-mcp-app/server.mts and verifies that the loader
// can build MCP tools, list the ui:// screen, and read the app-body HTML.
import { describe, expect, it } from "vitest";

interface LoadedModule {
  app: { appId: string; title: string };
  operations: Array<{ name: string; title: string; readOnly: boolean; destructive: boolean; openWorld: boolean; screen: string; input: unknown }>;
  screens: Array<{ id: string; title: string; connectDomains: string[]; html: () => string }>;
}

describe("Itonami MCP loader for Kensaku", () => {
  it("dynamically loads the module and serves all tools and the ui:// app-body screen", async () => {
    const mod = (await import("../../operations/kensaku.mts")) as unknown as LoadedModule;
    const registration = { appId: "network.awai.kensaku", prefix: "kensaku" };
    expect(mod.app.appId).toBe(registration.appId);
    expect(mod.operations).toHaveLength(11);
    const tools = mod.operations.map((operation) => ({
      name: `${registration.prefix}_${operation.name}`,
      title: `${mod.app.title}: ${operation.title}`,
      inputSchema: operation.input,
      annotations: { readOnlyHint: operation.readOnly, destructiveHint: operation.destructive, openWorldHint: operation.openWorld },
      _meta: { ui: { resourceUri: `ui://${mod.app.appId}/${operation.screen}` } },
    }));
    expect(tools.map((tool) => tool.name)).toEqual([
      "kensaku_document_read", "kensaku_ranking_signal_read", "kensaku_search_history_read",
      "kensaku_search_index_read", "kensaku_search_path_read", "kensaku_search_query_read",
      "kensaku_create_search_query", "kensaku_define_search_path", "kensaku_delete_search_history",
      "kensaku_index_document", "kensaku_update_ranking_signal",
    ]);
    expect(tools.every((tool) => tool._meta.ui.resourceUri === "ui://network.awai.kensaku/app")).toBe(true);
    expect(tools.filter((tool) => tool.annotations.readOnlyHint)).toHaveLength(6);
    expect(tools.filter((tool) => !tool.annotations.readOnlyHint)).toHaveLength(5);

    const resources = mod.screens.map((screen) => ({
      uri: `ui://${mod.app.appId}/${screen.id}`,
      name: `${mod.app.appId}/${screen.id}`,
      title: screen.title,
      mimeType: "text/html;profile=mcp-app",
    }));
    expect(resources).toEqual([{ uri: "ui://network.awai.kensaku/app", name: "network.awai.kensaku/app", title: "Kensaku", mimeType: "text/html;profile=mcp-app" }]);
    const html = mod.screens[0].html();
    expect(html).toContain("検索する");
    expect(html).toContain("network.awai.kensaku");
    expect(html).toContain("default-src 'none'");
  });
});
