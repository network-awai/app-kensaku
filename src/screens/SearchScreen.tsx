// 検索: search box with suggestions (Function `suggestions`), scope, results
// recorded by the `run-query` action, per-source filtering (Function `search`).
// Tapping a result opens the app that owns it.
import { useOsdkFunction, useOsdkObject, useOsdkObjects } from "@osdk/react";
import { ActionButton, SkeletonBar } from "@osdk/react-components/primitives";
import { Button, Card, Container, Heading, SearchField, Stack, Status } from "@awai/ui/react";
import { useEffect, useId, useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { Document, SearchHistoryEntry, SearchResult, deleteSearchQuery, runQuery, search, suggestions } from "@kensaku/osdk";
import { useAwai } from "../ui/AwaiContext.js";
import { searchThroughCanonicalConsent } from "../consent.js";
import { SCOPE_LABELS, SOURCE_LABELS, openTargetFor, type DocumentLike } from "../ui/sources.js";
import { newId, useRunAction } from "../ui/useRunAction.js";

const FILTERS = ["", "otegamiMessage", "hozonFile", "memoNote", "renrakusakiPerson", "web"] as const;
export type ScreenState = "loading" | "empty" | "denied" | "error" | "stale" | "unknown";

const STATE_COPY: Record<ScreenState, { title: string; detail: string }> = {
  loading: { title: "検索結果を読み込んでいます。", detail: "読み込みが終わるまで、件数や結果は表示しません。" },
  empty: { title: "まだ検索結果はありません。", detail: "言葉を入れて検索すると、ここに結果が表示されます。" },
  denied: { title: "検索結果を表示できません。", detail: "この端末では、検索結果を見る許可がありません。" },
  error: { title: "検索結果を読み込めませんでした。", detail: "通信をやり直してください。" },
  stale: { title: "検索結果が古い可能性があります。", detail: "読み込み済みの内容は残していますが、最新とは確認できません。" },
  unknown: { title: "検索結果の状態を確認できません。", detail: "値が未確認のため、件数や内容を表示しません。" },
};

function stateFromError(error: unknown): ScreenState {
  const status = (error as { status?: number; code?: string } | null)?.status;
  const code = (error as { code?: string } | null)?.code;
  if (status === 401 || status === 403 || code === "PERMISSION_DENIED" || code === "DENIED") return "denied";
  if (status === 503 || status === 504 || code === "STALE") return "stale";
  if (status === 502 || code === "UNKNOWN") return "unknown";
  return "error";
}

export interface SearchRequest {
  readonly text: string;
  readonly nonce: number;
}

export interface SearchScreenProps {
  readonly request?: SearchRequest;
  readonly forcedState?: ScreenState;
}

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function SearchScreen({ request, forcedState }: SearchScreenProps) {
  if (forcedState) return <SearchStateView state={forcedState} />;
  return <SearchWorkspace request={request} />;
}

function SearchStateView({ state }: { state: ScreenState }) {
  const copy = STATE_COPY[state];
  return (
    <Container className="search-shell" data-state={state}>
      <Stack>
        <Heading level={1}>検索</Heading>
        <Status>{state}</Status>
        <Card>
          <Heading level={2}>{copy.title}</Heading>
          <p>{copy.detail}</p>
          {state === "loading" ? <SkeletonBar width="72%" height={16} /> : null}
          {state === "error" ? <Button onClick={() => window.location.reload()}>再読み込み</Button> : null}
          {state === "empty" ? <Button onClick={() => window.location.reload()}>検索を始める</Button> : null}
        </Card>
      </Stack>
    </Container>
  );
}

function SearchWorkspace({ request }: { request?: SearchRequest }) {
  const { engine, setStatus } = useAwai();
  const [text, setText] = useState("");
  const [scope, setScope] = useState<string>("apps");
  const [filter, setFilter] = useState<string>("");
  const [queryId, setQueryId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const listId = useId();
  const typed = useDebounced(text.trim(), 120);
  const runQueryAction = useRunAction(runQuery);
  const deleteQuery = useRunAction(deleteSearchQuery);

  const suggest = useOsdkFunction(suggestions, {
    params: { prefix: typed, limit: 8 },
    enabled: typed.length > 0,
    dependsOn: [SearchHistoryEntry, Document],
  });
  const options = typed.length > 0 ? (suggest.data ?? []) : [];

  async function submit(value: string, nextScope = scope) {
    const q = value.trim();
    if (!q) return;
    setOpen(false);
    setError(null);
    const id = newId("q");
    const params = { queryId: id, queryText: q, scope: nextScope, pageSize: 20, language: "ja" };
    let outcome = await runQueryAction.run(params);
    if (!outcome.ok && nextScope === "web") {
      const refused = outcome.message?.includes("KOTOBA-164") || outcome.message?.includes("同意");
      if (refused) {
        let approved = false;
        try {
          await searchThroughCanonicalConsent(q, async ({ queryText }) => {
            if (queryText !== q) throw new Error("検索する言葉が変わりました。");
            engine.grantConsent("run-query", { scope: "explicit", purpose: "web-search", recipients: ["web"] });
            approved = true;
            return { approved: true };
          });
        } catch {
          approved = false;
        }
        if (approved) outcome = await runQueryAction.run(params);
        else outcome = { ok: false, cancelled: true, message: "何も送っていません。" };
      }
    }
    if (!outcome.ok) {
      setError(outcome.message?.includes("KOTOBA-164") ? "ウェブ検索の同意が得られませんでした。何も送っていません。" : outcome.message ?? null);
      return;
    }
    setFilter("");
    setSubmitted(q);
    setQueryId(id);
    setStatus(`「${q}」を検索しました。`);
  }

  useEffect(() => {
    if (request?.text) {
      setText(request.text);
      void submit(request.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.nonce]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void submit(active >= 0 && options[active] ? options[active]! : text);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open || options.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  async function forget() {
    if (!queryId) return;
    const r = await deleteQuery.run({ objectToDeleteParameter: queryId });
    if (r.ok) {
      setQueryId(null);
      setSubmitted("");
      setStatus("この検索と結果を削除しました。");
    } else setError(r.message ?? null);
  }

  return (
    <section className="awai-stack" aria-labelledby="search-title">
      <Heading level={1} className="awai-sr-only">検索</Heading>
      <form role="search" onSubmit={onSubmit} className="app-search-form">
        <SearchField
          id="q"
          label="検索する言葉"
          iconSrc="./awai-ui/ui-assets/search.svg"
          placeholder="メール、ファイル、メモ、連絡先を検索"
          value={text}
          role="combobox"
          aria-expanded={open && options.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          onInput={(e) => {
            setText((e.target as HTMLInputElement).value);
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
        />
        {text ? <Button variant="text" className="app-compact" onClick={() => setText("")} aria-label="入力を消す">×</Button> : null}
        {open && options.length > 0 ? (
          <ul id={listId} role="listbox" aria-label="候補" className="app-suggestions awai-card">
            {options.map((o, i) => (
              <li
                key={o}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className="app-suggestion"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setText(o);
                  void submit(o);
                }}
              >
                {o}
              </li>
            ))}
          </ul>
        ) : null}
        <fieldset className="app-chips" aria-label="探す範囲">
          <legend className="awai-sr-only">探す範囲</legend>
          {Object.entries(SCOPE_LABELS).map(([value, label]) => (
            <label key={value} className="app-chip" data-checked={scope === value}>
              <input type="radio" name="scope" value={value} checked={scope === value} onChange={() => setScope(value)} />
              {label}
            </label>
          ))}
        </fieldset>
        <ActionButton type="submit" variant="primary" aria-busy={runQueryAction.isPending} disabled={runQueryAction.isPending}>
          検索する
        </ActionButton>
      </form>
      {error ? (
        <p role="alert" className="awai-error">
          {error}
        </p>
      ) : null}
      {queryId ? (
        <Results queryId={queryId} queryText={submitted} filter={filter} setFilter={setFilter} onForget={forget} />
      ) : (
        <Status className="awai-muted">言葉を入れて検索すると、メール・ファイル・メモ・連絡先をまとめて探します。</Status>
      )}
    </section>
  );
}

function Results({ queryId, queryText, filter, setFilter, onForget }: { queryId: string; queryText: string; filter: string; setFilter: (f: string) => void; onForget: () => void }) {
  const results = useOsdkObjects(SearchResult, { where: { queryId: { $eq: queryId } }, orderBy: { rank: "asc" } });
  const filtered = useOsdkFunction(search, {
    // The 2.101 array-parameter type resolves to never[] for this SDK; the value is a string[].
    params: { queryText, sourceKinds: (filter ? [filter] : []) as never[], limit: 50 },
    enabled: filter !== "",
    dependsOn: [Document],
  });
  const rows = useMemo(() => results.data ?? [], [results.data]);
  return (
    <section aria-labelledby="results-title" className="awai-stack">
      <div className="app-row">
        <h2 id="results-title" className="awai-heading">
          「{queryText}」の結果
        </h2>
        <Button variant="text" className="app-compact" onClick={onForget}>
          この検索を削除
        </Button>
      </div>
      <div className="app-chips" role="group" aria-label="種類でしぼる">
        {FILTERS.map((f) => (
          <Button key={f || "all"} variant="tonal" className="app-chip" aria-pressed={filter === f} data-checked={filter === f} onClick={() => setFilter(f)}>
            {f ? SOURCE_LABELS[f] : "すべて"}
          </Button>
        ))}
      </div>
      {filter === "" ? (
        results.isLoading && rows.length === 0 ? (
          <Status className="awai-muted">探しています…</Status>
        ) : rows.length === 0 ? (
          <Status>見つかりませんでした。別の言葉で試してください。</Status>
        ) : (
          <ol className="app-list" aria-label="検索結果">
            {rows.map((r) => (
              <ResultRow key={r.resultId} documentId={r.documentId ?? ""} snippet={r.snippet} />
            ))}
          </ol>
        )
      ) : (filtered.data ?? []).length === 0 ? (
          <Status>{SOURCE_LABELS[filter]}には見つかりませんでした。</Status>
      ) : (
        <ol className="app-list" aria-label={`${SOURCE_LABELS[filter]}の結果`}>
          {(filtered.data ?? []).map((hit) => (
            <ResultRow key={hit.documentId} documentId={hit.documentId} snippet={hit.snippet} />
          ))}
        </ol>
      )}
    </section>
  );
}

function ResultRow({ documentId, snippet }: { documentId: string; snippet?: string }) {
  const { openApp, setStatus } = useAwai();
  const doc = useOsdkObject(Document, documentId);
  const d = doc.object;
  if (!d) return <li className="awai-card awai-muted">読み込み中…</li>;
  const target = openTargetFor(d as unknown as DocumentLike);
  const kind = SOURCE_LABELS[d.sourceKind ?? ""] ?? "";
  return (
    <li>
      <button
        type="button"
        className="app-result awai-card"
        onClick={() => (target ? void openApp(target) : setStatus("この結果を開くアプリがありません。"))}
        aria-label={`${d.title}（${kind}）を開く`}
      >
        <span className="awai-caption awai-muted">
          {kind}
          {d.url ? ` · ${d.url}` : ""}
        </span>
        <span className="app-result-title">{d.title}</span>
        {snippet ?? d.snippet ? <span className="awai-caption">{snippet ?? d.snippet}</span> : null}
      </button>
    </li>
  );
}
