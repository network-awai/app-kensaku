import { useMemo } from "react";
import { App } from "./App.js";
import { KensakuScreen, type ScreenState } from "./KensakuScreen.js";
import { LocalOsdkEngine } from "./osdk/generatedEngine.js";

const meta = { title: "検索/KensakuScreen", component: KensakuScreen, args: { forcedState: "empty" as ScreenState }, parameters: { layout: "fullscreen" } };
export default meta;
const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];
export const LightAndDark = { render: () => <div>{(["light", "dark"] as const).flatMap((theme) => states.map((state) => <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}><KensakuScreen forcedState={state} /></div>))}</div> };

const SAMPLE_OBJECTS = {
  SearchQuery: {
    "q-recorded": {
      queryId: "q-recorded",
      queryText: "年末のメモ",
      filterExpression: "",
      resultCount: 1,
      egressPermitted: false,
      governanceStatus: "recorded",
      createdAt: "2026-12-20T09:00:00.000Z",
      updatedAt: "2026-12-20T09:00:00.000Z",
    },
    "q-missing": {
      queryId: "q-missing",
      queryText: "記録のない検索",
      filterExpression: "",
      resultCount: 0,
      egressPermitted: false,
      governanceStatus: "recorded",
    },
  },
  Document: {
    "d-1": {
      documentId: "d-1",
      title: "年末の買い物リスト",
      queryId: "q-recorded",
      signalId: "s-1",
      indexedAt: "2026-12-24T09:00:00.000Z",
      egressPermitted: false,
      governanceStatus: "recorded",
    },
  },
  RankingSignal: {
    "s-1": {
      signalId: "s-1",
      signalType: "title_match",
      weight: 0.9,
      isActive: true,
      targetDocumentId: "d-1",
      egressPermitted: false,
      governanceStatus: "recorded",
    },
  },
};

function ResultRowsDemo() {
  const { engine, client } = useMemo(() => {
    const serialized = JSON.stringify({ schema: "awai.ontology.snapshot.v1", objects: SAMPLE_OBJECTS });
    const nextEngine = new LocalOsdkEngine({
      storageKey: "kensaku-story-provenance",
      storage: { getItem: () => serialized, setItem: () => undefined },
    });
    return { engine: nextEngine, client: nextEngine.createOsdkClient() };
  }, []);
  return <App client={client} engine={engine} />;
}

export const ResultRowsLightAndDark = {
  render: () => (
    <div>
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-awai-theme={theme}>
          <ResultRowsDemo />
        </div>
      ))}
    </div>
  ),
};
