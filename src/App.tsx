import type { Client } from "@osdk/client";
import { OsdkProvider } from "@osdk/react";
import { OsdkThemeProvider } from "@osdk/react-components/experimental/theme";
import { bind_native, Navigation } from "@awai/ui/react";
import { useEffect, useState, type MouseEvent } from "react";
import type { LocalOntologyEngine } from "./osdk/localEngine.js";
import type { ShellHost } from "./osdk/shell.js";
import { HistoryScreen } from "./screens/HistoryScreen.js";
import { SearchScreen, type SearchRequest } from "./screens/SearchScreen.js";
import { SettingsScreen } from "./screens/SettingsScreen.js";
import { SourcesScreen } from "./screens/SourcesScreen.js";
import { AwaiProvider, useAwai } from "./ui/AwaiContext.js";
import { useLaunchTargets } from "./ui/useLaunchTargets.js";

export type Tab = "search" | "history" | "sources" | "settings";

const TABS: ReadonlyArray<[Tab, string]> = [
  ["search", "検索"],
  ["history", "履歴"],
  ["sources", "検索する場所"],
  ["settings", "設定"],
];

export interface AppProps {
  client: Client;
  engine: LocalOntologyEngine;
  shell: ShellHost;
  initialQuery?: string;
}

export function App({ client, engine, shell, initialQuery }: AppProps) {
  useEffect(() => bind_native(document.documentElement), []);
  return (
    <OsdkThemeProvider defaultTheme="system">
      <OsdkProvider client={client}>
        <AwaiProvider engine={engine} shell={shell}>
          <Workspace initialQuery={initialQuery} />
        </AwaiProvider>
      </OsdkProvider>
    </OsdkThemeProvider>
  );
}

function Workspace({ initialQuery }: { initialQuery?: string }) {
  const { status, engine } = useAwai();
  const [tab, setTab] = useState<Tab>("search");
  const [request, setRequest] = useState<SearchRequest | undefined>(initialQuery ? { text: initialQuery, nonce: 1 } : undefined);
  useLaunchTargets((t) => {
    if (!t.text) return;
    setTab("search");
    setRequest({ text: t.text, nonce: Date.now() });
  });
  useEffect(() => {
    document.title = `検索 — ${TABS.find(([t]) => t === tab)?.[1] ?? ""}`;
  }, [tab]);
  return (
    <div className="awai-container">
      {engine.loadError ? (
        <p role="alert" className="awai-error">
          保存データを読めませんでした。データは消さずに残し、変更を止めています。
        </p>
      ) : null}
      <main>
        {tab === "search" ? <SearchScreen request={request} /> : null}
        {tab === "history" ? (
          <HistoryScreen
            onSearchAgain={(text) => {
              setRequest({ text, nonce: Date.now() });
              setTab("search");
            }}
          />
        ) : null}
        {tab === "sources" ? <SourcesScreen /> : null}
        {tab === "settings" ? <SettingsScreen /> : null}
      </main>
      <p className="awai-status app-status" role="status" aria-live="polite">
        {status}
      </p>
      <Navigation
        label="画面"
        current={tab}
        items={TABS.map(([id, label]) => ({ id, label, href: `#${id}` }))}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          event.preventDefault();
          const id = event.currentTarget.getAttribute("href")?.slice(1) as Tab | undefined;
          if (id) setTab(id);
        }}
      />
    </div>
  );
}

