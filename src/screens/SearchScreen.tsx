// 検索: search box with suggestions (Function `suggestions`), scope, results
// recorded by the `run-query` action, per-source filtering (Function `search`).
// Tapping a result opens the app that owns it.
import { useOsdkFunction, useOsdkObject, useOsdkObjects } from "@osdk/react";
import { useEffect, useId, useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { Document, SearchHistoryEntry, SearchResult, deleteSearchQuery, runQuery, search, suggestions } from "@kensaku/osdk";
import { useAwai } from "../ui/AwaiContext.js";
import { SCOPE_LABELS, SOURCE_LABELS, openTargetFor, type DocumentLike } from "../ui/sources.js";
import { newId, useRunAction } from "../ui/useRunAction.js";

const FILTERS = ["", "otegamiMessage", "hozonFile", "memoNote", "renrakusakiPerson", "web"] as const;

export interface SearchRequest {
  readonly text: string;
  readonly nonce: number;
}

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function SearchScreen({ request }: { request?: SearchRequest }) {
  const { setStatus } = useAwai();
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
    const outcome = await runQueryAction.run(
      { queryId: id, queryText: q, scope: nextScope, pageSize: 20, language: "ja" },
      {
        title: "ウェブでも検索します",
        detail: `「${q}」をウェブ検索に送って結果を取りに行きます。アプリと端末の中だけを探すときは「アプリ」か「この端末」を選んでください。`,
        recipients: ["ウェブ検索"],
        purpose: "web-search",
      },
    );
    if (!outcome.ok) {
      setError(outcome.message ?? null);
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
      <h1 id="search-title" className="awai-heading awai-sr-only">
        検索
      </h1>
      <form role="search" onSubmit={onSubmit} className="app-search-form">
        <div className="awai-search">
          <img className="awai-icon" src="./awai-ui/ui-assets/search.svg" alt="" aria-hidden="true" />
          <label htmlFor="q" className="awai-sr-only">
            検索する言葉
          </label>
          <input
            id="q"
            type="search"
            role="combobox"
            aria-expanded={open && options.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete="off"
            enterKeyHint="search"
            placeholder="メール、ファイル、メモ、連絡先を検索"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={onKeyDown}
          />
          {text ? (
            <button type="button" className="awai-button awai-button--text app-compact" onClick={() => setText("")} aria-label="入力を消す">
              ×
            </button>
          ) : null}
        </div>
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
        <button type="submit" className="awai-button awai-button--primary" aria-busy={runQueryAction.isPending}>
          検索する
        </button>
      </form>
      {error ? (
        <p role="alert" className="awai-error">
          {error}
        </p>
      ) : null}
      {queryId ? (
        <Results queryId={queryId} queryText={submitted} filter={filter} setFilter={setFilter} onForget={forget} />
      ) : (
        <p className="awai-muted">言葉を入れて検索すると、メール・ファイル・メモ・連絡先をまとめて探します。</p>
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
        <button type="button" className="awai-button awai-button--text app-compact" onClick={onForget}>
          この検索を削除
        </button>
      </div>
      <div className="app-chips" role="group" aria-label="種類でしぼる">
        {FILTERS.map((f) => (
          <button key={f || "all"} type="button" className="app-chip" aria-pressed={filter === f} data-checked={filter === f} onClick={() => setFilter(f)}>
            {f ? SOURCE_LABELS[f] : "すべて"}
          </button>
        ))}
      </div>
      {filter === "" ? (
        results.isLoading && rows.length === 0 ? (
          <p className="awai-muted">探しています…</p>
        ) : rows.length === 0 ? (
          <p>見つかりませんでした。別の言葉で試してください。</p>
        ) : (
          <ol className="app-list" aria-label="検索結果">
            {rows.map((r) => (
              <ResultRow key={r.resultId} documentId={r.documentId ?? ""} snippet={r.snippet} />
            ))}
          </ol>
        )
      ) : (filtered.data ?? []).length === 0 ? (
        <p>{SOURCE_LABELS[filter]}には見つかりませんでした。</p>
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
