import { useMemo, useState } from "react";
import { useOsdkObjects } from "@osdk/react";
import { ActionButton, Dialog, SkeletonBar } from "@osdk/react-components/primitives";
import { Button, Card, Container, Field, Heading, Navigation, SearchField, Stack } from "@awai/ui/react";
import { Document, RankingSignal, SearchQuery, createSearchQuery } from "@kensaku/osdk";
import { useAction, useAwai, newId, nowIso } from "./awai-osdk/osdk.js";
import { STORED_DATA_UNREADABLE } from "./osdk/generatedEngine.js";
import {
  buildResultProvenance,
  LOCAL_ONLY_NOTICE,
  LOCAL_ONLY_SAVE_HINT,
  matchSearchQueryRow,
} from "./provenance.js";

export type ScreenState = "loading" | "empty" | "denied" | "error" | "stale" | "unknown";
export interface KensakuScreenProps { forcedState?: ScreenState }
const COPY: Record<ScreenState, { title: string; detail: string }> = {
  loading: { title: "検索を読み込んでいます。", detail: "読み込みが終わるまで、値は表示しません。" },
  empty: { title: "検索はまだありません。", detail: "最初の項目を作ると、ここに表示されます。" },
  denied: { title: "検索を表示できません。", detail: "この端末では、検索を見る許可がありません。" },
  error: { title: "検索を読み込めませんでした。", detail: "再読み込みしてください。" },
  stale: { title: "検索が古い可能性があります。", detail: "読み込み済みの内容は残していますが、最新とは確認できません。" },
  unknown: { title: "検索の状態を確認できません。", detail: "値が未確認のため、件数や内容を表示しません。" },
};
const stateFromError = (error: unknown): ScreenState => {
  const status = (error as { status?: number; code?: string } | null)?.status;
  const code = (error as { code?: string } | null)?.code;
  if (status === 401 || status === 403 || code === "PERMISSION_DENIED" || code === "DENIED") return "denied";
  if (status === 503 || status === 504 || code === "STALE") return "stale";
  if (status === 502 || code === "UNKNOWN") return "unknown";
  return "error";
};
const actionParams = (params: Record<string, unknown>) => ({ ...params, egressPermitted: false, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: "governed", governanceStatus: "recorded" });

export function KensakuScreen({ forcedState }: KensakuScreenProps) { return forcedState ? <StateView state={forcedState} /> : <Workspace />; }
function StateView({ state }: { state: ScreenState }) {
  const copy = COPY[state];
  return (
    <div data-state={state}>
      <Container className="kensakuscreen-shell awai-native-host">
        <Stack>
          <Heading level={1}>検索</Heading>
          <p className="app-transmission-status" role="note" aria-label="検索の送信状態">{LOCAL_ONLY_NOTICE}</p>
          <Card>
            <Heading level={2}>{copy.title}</Heading>
            <p>{copy.detail}</p>
            {state === "loading" ? <SkeletonBar width="72%" height={16} /> : null}
            {state === "error" ? <Button onClick={() => window.location.reload()}>再読み込み</Button> : null}
          </Card>
        </Stack>
      </Container>
    </div>
  );
}
function Workspace() {
  const { engine } = useAwai();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [failed, setFailed] = useState(false);
  const { data, isLoading, error, refetch } = useOsdkObjects(SearchQuery, { pageSize: 200 });
  const docsQuery = useOsdkObjects(Document, { pageSize: 200 });
  const signalsQuery = useOsdkObjects(RankingSignal, { pageSize: 200 });
  const allDocuments = docsQuery.data ?? [];
  const allSignals = signalsQuery.data ?? [];
  const state: ScreenState | "ready" = engine.journalUnreadable
    ? "error"
    : isLoading || docsQuery.isLoading || signalsQuery.isLoading
      ? "loading"
      : error
        ? stateFromError(error)
        : data && data.length === 0
          ? "empty"
          : "ready";
  const rowEntries = useMemo(() => {
    const hasInput = query.trim().length > 0;
    const entries = (data ?? []).flatMap((row, index) => {
      const linkedDocs = allDocuments.filter((doc) => doc.queryId === row.queryId);
      const match = matchSearchQueryRow(row, linkedDocs, query);
      if (!match.matched) return [];
      const provenance = buildResultProvenance(row, allDocuments, allSignals, query);
      return [{ row, index, score: match.score, provenance }];
    });
    if (hasInput) {
      entries.sort((a, b) => b.score - a.score || a.index - b.index);
    }
    return entries;
  }, [data, allDocuments, allSignals, query]);
  const selectedEntry = rowEntries.find((entry) => entry.row.queryId === selectedId) ?? rowEntries[0];
  const create = useAction(createSearchQuery);
  function reloadAll() {
    void Promise.all([refetch(), docsQuery.refetch(), signalsQuery.refetch()]);
  }
  function openDialog() {
    setFailed(false);
    setCreating(true);
  }
  async function createItem() {
    setFailed(false);
    const params: Record<string, unknown> = { queryId: newId("item"), queryText: query.trim() || "検索", filterExpression: "", resultCount: 0, createdAt: nowIso(), updatedAt: nowIso() };
    if (!(await create.run(actionParams(params), "検索するを作成しました。"))) return setFailed(true);
    setCreating(false);
  }
  return (
    <div data-state={state}>
      <Container className="kensakuscreen-shell awai-native-host">
        <Stack>
          <Heading level={1}>検索</Heading>
          <p className="app-transmission-status" role="note" aria-label="検索の送信状態">{LOCAL_ONLY_NOTICE}</p>
          {state === "empty" ? (
            <Card>
              <Heading level={2}>{COPY.empty.title}</Heading>
              <p>{COPY.empty.detail}</p>
              <ActionButton variant="primary" onClick={openDialog}>検索する</ActionButton>
            </Card>
          ) : null}
          {state === "denied" || state === "stale" || state === "unknown" || (state === "error" && !engine.journalUnreadable) ? (
            <Card>
              <Heading level={2}>{COPY[state].title}</Heading>
              <p>{COPY[state].detail}</p>
              <Button onClick={reloadAll}>再読み込み</Button>
            </Card>
          ) : null}
          <SearchField id="app-search" label="検索する言葉" value={query} onInput={(event) => setQuery((event.target as HTMLInputElement).value)} />
          <div className="app-toolbar">
            <ActionButton variant="primary" onClick={openDialog} disabled={create.isPending}>検索する</ActionButton>
            <Button variant="text" onClick={reloadAll}>再読み込み</Button>
          </div>
          <div className="app-layout">
            <Card className="app-list">
              <Heading level={2}>検索結果</Heading>
              {state === "loading" ? (
                <>
                  <p>{COPY.loading.title}</p>
                  <SkeletonBar width="100%" height={20} />
                </>
              ) : null}
              <ul>
                {rowEntries.map(({ row, provenance }) => (
                  <li key={row.queryId}>
                    <button
                      type="button"
                      aria-current={row.queryId === selectedEntry?.row.queryId ? "page" : undefined}
                      onClick={() => setSelectedId(row.queryId)}
                    >
                      <span className="app-result-row-head">
                        <strong>{String(row.queryText ?? "未確認")}</strong>
                        <span>{String(row.resultCount ?? "未確認")}</span>
                      </span>
                      <span className="app-result-meta">
                        <span>
                          取得日:{" "}
                          {provenance.fetchedAtIso ? (
                            <time dateTime={provenance.fetchedAtIso}>{provenance.fetchedAtLabel}</time>
                          ) : (
                            provenance.fetchedAtLabel
                          )}
                        </span>
                        <span>理由: {provenance.reasonLabel}</span>
                        <span>送信状態: {provenance.transmissionLabel}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="app-detail">
              <Heading level={2}>検索の詳細</Heading>
              {selectedEntry ? (
                <>
                  <p>{String(selectedEntry.row.queryText ?? "未確認")}</p>
                  <div className="app-detail-meta">
                    <p>結果: {String(selectedEntry.row.resultCount ?? "未確認")}</p>
                    <p>
                      取得日:{" "}
                      {selectedEntry.provenance.fetchedAtIso ? (
                        <time dateTime={selectedEntry.provenance.fetchedAtIso}>{selectedEntry.provenance.fetchedAtLabel}</time>
                      ) : (
                        selectedEntry.provenance.fetchedAtLabel
                      )}
                    </p>
                    <p>理由: {selectedEntry.provenance.reasonLabel}</p>
                    <p>送信状態: {selectedEntry.provenance.transmissionLabel}</p>
                  </div>
                  {selectedEntry.provenance.linkedDocuments.length > 0 ? (
                    <ul className="app-detail-docs">
                      {selectedEntry.provenance.linkedDocuments.map((doc) => (
                        <li key={doc.documentId}>
                          <strong>{doc.title}</strong>
                          <span>
                            取得日:{" "}
                            {doc.fetchedAtIso ? <time dateTime={doc.fetchedAtIso}>{doc.fetchedAtLabel}</time> : doc.fetchedAtLabel}
                          </span>
                          <span>理由: {doc.reasonLabel}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              ) : (
                <p>一覧から項目を選んでください。</p>
              )}
            </Card>
          </div>
        </Stack>
        <Dialog isOpen={creating} onOpenChange={setCreating} title="検索する" footer={<Button onClick={() => setCreating(false)}>閉じる</Button>}>
          <Stack>
            <Field id="item-title" label="検索の名前">
              <input id="item-title" value={query} onChange={(event) => setQuery(event.target.value)} />
            </Field>
            <p className="awai-caption awai-muted">{LOCAL_ONLY_SAVE_HINT}</p>
            {failed ? <p role="alert">{engine.journalUnreadable ? STORED_DATA_UNREADABLE : "保存できませんでした。もう一度お試しください。"}</p> : null}
            <ActionButton variant="primary" onClick={() => void createItem()} disabled={create.isPending}>検索を記録する</ActionButton>
          </Stack>
        </Dialog>
        <Navigation label="検索の画面" current="home" items={[{ id: "home", label: "検索", href: "#home" }]} />
      </Container>
    </div>
  );
}
