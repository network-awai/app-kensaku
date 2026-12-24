import { useMemo, useState } from "react";
import { useOsdkObjects } from "@osdk/react";
import { ActionButton, Dialog, SkeletonBar } from "@osdk/react-components/primitives";
import { Button, Card, Container, Field, Heading, Navigation, SearchField, Stack, Status } from "@awai/ui/react";
import { SearchQuery, createSearchQuery } from "@kensaku/osdk";
import { useAction, useAwai, newId, nowIso } from "./awai-osdk/osdk.js";
import { STORED_DATA_UNREADABLE } from "./osdk/generatedEngine.js";

export type ScreenState = "loading" | "empty" | "denied" | "error" | "stale" | "unknown";
export interface KensakuScreenProps { forcedState?: ScreenState }
const COPY: Record<ScreenState, { title: string; detail: string }> = {
  loading: { title: "検索を読み込んでいます。", detail: "読み込みが終わるまで、値は表示しません。" },
  empty: { title: "検索はまだありません。", detail: "最初の項目を作ると、ここに表示されます。" },
  denied: { title: "検索を表示できません。", detail: "この端末では、検索を見る許可がありません。" },
  error: { title: "検索を読み込めませんでした。", detail: "通信をやり直してください。" },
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
  return <Container className="kensakuscreen-shell awai-native-host" data-state={state}><Stack><Heading level={1}>検索</Heading><Status>{state}</Status><Card><Heading level={2}>{copy.title}</Heading><p>{copy.detail}</p>{state === "loading" ? <SkeletonBar width="72%" height={16} /> : null}{state === "error" ? <Button onClick={() => window.location.reload()}>再読み込み</Button> : null}</Card></Stack></Container>;
}
function Workspace() {
  const { engine } = useAwai();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [failed, setFailed] = useState(false);
  const { data, isLoading, error, refetch } = useOsdkObjects(SearchQuery, { pageSize: 200 });
  const state: ScreenState | "ready" = engine.journalUnreadable ? "error" : isLoading ? "loading" : error ? stateFromError(error) : data && data.length === 0 ? "empty" : "ready";
  const rows = useMemo(() => (data ?? []).filter((row) => !query.trim() || String(row.queryText ?? "").toLowerCase().includes(query.trim().toLowerCase())), [data, query]);
  const selected = rows.find((row) => row.queryId === selectedId) ?? rows[0];
  const create = useAction(createSearchQuery);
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
  return <Container className="kensakuscreen-shell awai-native-host" data-state={state}><Stack><Heading level={1}>検索</Heading><Status>{state}</Status>{state === "empty" ? <Card><Heading level={2}>{COPY.empty.title}</Heading><p>{COPY.empty.detail}</p><ActionButton variant="primary" onClick={openDialog}>検索する</ActionButton></Card> : null}{state === "stale" || state === "unknown" ? <Card><p>{COPY[state].detail}</p><Button onClick={() => void refetch()}>再読み込み</Button></Card> : null}<SearchField id="app-search" label="検索する言葉" value={query} onInput={(event) => setQuery((event.target as HTMLInputElement).value)} /><div className="app-toolbar"><ActionButton variant="primary" onClick={openDialog} disabled={create.isPending}>検索する</ActionButton><Button variant="text" onClick={() => void refetch()}>再読み込み</Button></div><div className="app-layout"><Card className="app-list"><Heading level={2}>検索結果</Heading>{state === "loading" ? <SkeletonBar width="100%" height={20} /> : null}<ul>{rows.map((row) => <li key={row.queryId}><button type="button" aria-current={row.queryId === selected?.queryId ? "page" : undefined} onClick={() => setSelectedId(row.queryId)}><strong>{String(row.queryText ?? "未確認")}</strong><span>{String(row.resultCount ?? "未確認")}</span></button></li>)}</ul></Card><Card className="app-detail"><Heading level={2}>検索の詳細</Heading>{selected ? <><p>{String(selected.queryText ?? "未確認")}</p><p>結果: {String(selected.resultCount ?? "未確認")}</p><p>状態: {String((selected as Record<string, unknown>).status ?? (selected as Record<string, unknown>).governanceStatus ?? "unknown")}</p></> : <p>一覧から項目を選んでください。</p>}</Card></div></Stack><Dialog isOpen={creating} onOpenChange={setCreating} title="検索する" footer={<Button onClick={() => setCreating(false)}>閉じる</Button>}><Stack><Field id="item-title" label="検索の名前"><input id="item-title" value={query} onChange={(event) => setQuery(event.target.value)} /></Field>{failed ? <p role="alert">{engine.journalUnreadable ? STORED_DATA_UNREADABLE : "保存できませんでした。もう一度お試しください。"}</p> : null}<ActionButton variant="primary" onClick={() => void createItem()} disabled={create.isPending}>検索を記録する</ActionButton></Stack></Dialog><Navigation label="検索の画面" current="home" items={[{ id: "home", label: "検索", href: "#home" }]} /></Container>;
}

