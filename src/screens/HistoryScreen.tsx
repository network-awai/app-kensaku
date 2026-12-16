// 履歴: newest first (Function `searchHistory`), grouped by day; search again,
// delete one entry, clear everything, pause saving, keep for N days.
import { useOsdkFunction, useOsdkObject, useOsdkObjects } from "@osdk/react";
import { useState } from "react";
import { SearchHistory, SearchHistoryEntry, clearHistory, deleteHistoryEntry, searchHistory, updateSearchHistory } from "@kensaku/osdk";
import { useAwai } from "../ui/AwaiContext.js";
import { ConfirmDialog } from "../ui/ConsentDialog.js";
import { SCOPE_LABELS, dayLabel, formatDateTime } from "../ui/sources.js";
import { useRunAction } from "../ui/useRunAction.js";

const RETENTION = [
  [0, "ずっと残す"],
  [30, "30日"],
  [90, "90日"],
  [365, "1年"],
] as const;

export function HistoryScreen({ onSearchAgain }: { onSearchAgain: (text: string) => void }) {
  const { setStatus } = useAwai();
  const settings = useOsdkObjects(SearchHistory, {});
  const history = settings.data?.[0];
  const list = useOsdkFunction(searchHistory, { params: { limit: 200 }, dependsOn: [SearchHistoryEntry] });
  const clear = useRunAction(clearHistory);
  const update = useRunAction(updateSearchHistory);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const keys = (list.data ?? []).map((e) => String(e.$primaryKey));

  async function doClear(ok: boolean) {
    setConfirming(false);
    if (!ok || !history) return;
    const r = await clear.run({ objectToModifyParameter: history.historyId, clearedBefore: new Date(Date.now() + 1).toISOString() });
    if (r.ok) setStatus("検索履歴をすべて削除しました。");
    else setError(r.message ?? null);
  }

  async function setPaused(paused: boolean) {
    if (!history) return;
    const r = await update.run({ objectToModifyParameter: history.historyId, paused });
    if (r.ok) setStatus(paused ? "これからの検索は履歴に残しません。" : "検索を履歴に残します。");
    else setError(r.message ?? null);
  }

  async function setRetention(days: number) {
    if (!history) return;
    const r = await update.run({ objectToModifyParameter: history.historyId, retentionDays: days });
    if (r.ok) setStatus("履歴を残す期間を変えました。");
    else setError(r.message ?? null);
  }

  return (
    <section className="awai-stack" aria-labelledby="history-title">
      <div className="app-row">
        <h1 id="history-title" className="awai-heading">
          検索履歴
        </h1>
        <button type="button" className="awai-button awai-button--tonal app-compact" disabled={keys.length === 0} onClick={() => setConfirming(true)}>
          すべて削除
        </button>
      </div>
      {history ? (
        <div className="awai-card">
          <label>
            <input type="checkbox" checked={history.paused === true} onChange={(e) => void setPaused(e.target.checked)} />
            検索を履歴に残さない
          </label>
          <div className="awai-field">
            <label htmlFor="retention">履歴を残す期間</label>
            <select id="retention" value={String(history.retentionDays ?? 0)} onChange={(e) => void setRetention(Number(e.target.value))}>
              {RETENTION.map(([d, label]) => (
                <option key={d} value={d}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="awai-error">
          {error}
        </p>
      ) : null}
      {keys.length === 0 ? <p className="awai-muted">まだ検索履歴はありません。</p> : <HistoryList keys={keys} onSearchAgain={onSearchAgain} onError={setError} />}
      {confirming ? <ConfirmDialog title="検索履歴をすべて削除しますか？" detail="削除した履歴は元に戻せません。" confirmLabel="すべて削除" onAnswer={(ok) => void doClear(ok)} /> : null}
    </section>
  );
}

function HistoryList({ keys, onSearchAgain, onError }: { keys: string[]; onSearchAgain: (t: string) => void; onError: (m: string | null) => void }) {
  const entries = useOsdkObjects(SearchHistoryEntry, { where: { entryId: { $in: keys } }, orderBy: { searchedAt: "desc" } });
  const groups = new Map<string, typeof rows>();
  const rows = entries.data ?? [];
  for (const e of rows) {
    const label = dayLabel(e.searchedAt);
    groups.set(label, [...(groups.get(label) ?? []), e]);
  }
  return (
    <div className="awai-stack">
      {[...groups].map(([label, items]) => (
        <section key={label} aria-label={label}>
          <h2 className="awai-heading app-group-title">{label}</h2>
          <ul className="app-list">
            {items.map((e) => (
              <HistoryRow key={e.entryId} entryId={e.entryId} onSearchAgain={onSearchAgain} onError={onError} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function HistoryRow({ entryId, onSearchAgain, onError }: { entryId: string; onSearchAgain: (t: string) => void; onError: (m: string | null) => void }) {
  const { setStatus } = useAwai();
  const { object: e } = useOsdkObject(SearchHistoryEntry, entryId);
  const del = useRunAction(deleteHistoryEntry);
  if (!e) return null;
  return (
    <li className="app-history-row">
      <button type="button" className="app-result awai-card" onClick={() => onSearchAgain(e.queryText ?? "")} aria-label={`「${e.queryText}」をもう一度検索`}>
        <span className="app-result-title">{e.queryText}</span>
        <span className="awai-caption awai-muted">
          {formatDateTime(e.searchedAt)} · {SCOPE_LABELS[e.scope ?? ""] ?? ""} · {e.resultCount ?? 0}件
        </span>
      </button>
      <button
        type="button"
        className="awai-button awai-button--text app-compact"
        aria-label={`「${e.queryText}」を履歴から削除`}
        onClick={async () => {
          const r = await del.run({ objectToDeleteParameter: entryId });
          if (r.ok) setStatus(`「${e.queryText}」を履歴から削除しました。`);
          else onError(r.message ?? null);
        }}
      >
        削除
      </button>
    </li>
  );
}

