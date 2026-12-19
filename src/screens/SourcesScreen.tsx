// 検索する場所: turn each source on/off, see what it holds (Function
// `documentsFromSource`, each item opens its own app), add or remove a source.
import { useOsdkFunction, useOsdkObject, useOsdkObjects } from "@osdk/react";
import { useState } from "react";
import { Document, SearchSource, documentsFromSource, registerSearchSource, removeSearchSource, updateSearchSource } from "@kensaku/osdk";
import { SOURCE_KINDS } from "../../osdk/ontology-spec.mts";
import { sourceParams } from "../osdk/kensaku.js";
import { useAwai } from "../ui/AwaiContext.js";
import { ConfirmDialog } from "../ui/ConfirmDialog.js";
import { SOURCE_LABELS, openTargetFor, type DocumentLike } from "../ui/sources.js";
import { newId, nowIso, useRunAction } from "../ui/useRunAction.js";

export function SourcesScreen() {
  const { setStatus } = useAwai();
  const sources = useOsdkObjects(SearchSource, { orderBy: { displayName: "asc" } });
  const register = useRunAction(registerSearchSource);
  const [kind, setKind] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const rows = sources.data ?? [];
  const used = new Set(rows.map((s) => s.sourceKind));
  const free = SOURCE_KINDS.filter((k) => !used.has(k));

  async function add() {
    const k = kind || free[0];
    if (!k) return;
    const r = await register.run(sourceParams({ sourceId: newId("src"), displayName: SOURCE_LABELS[k] ?? k, sourceKind: k }));
    if (r.ok) {
      setStatus(`${SOURCE_LABELS[k]}を検索する場所に加えました。`);
      setKind("");
    } else setError(r.message ?? null);
  }

  return (
    <section className="awai-stack" aria-labelledby="sources-title">
      <h1 id="sources-title" className="awai-heading">
        検索する場所
      </h1>
      <p className="awai-muted awai-caption">オフにした場所は検索しません。中身は端末の中だけで探します。</p>
      {error ? (
        <p role="alert" className="awai-error">
          {error}
        </p>
      ) : null}
      <ul className="app-list">
        {rows.map((s) => (
          <SourceRow key={s.sourceId} sourceId={s.sourceId} onError={setError} />
        ))}
      </ul>
      {free.length > 0 ? (
        <div className="awai-card">
          <div className="awai-field">
            <label htmlFor="new-source">場所を加える</label>
            <select id="new-source" value={kind || free[0]} onChange={(e) => setKind(e.target.value)}>
              {free.map((k) => (
                <option key={k} value={k}>
                  {SOURCE_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="awai-button awai-button--tonal" onClick={() => void add()}>
            加える
          </button>
        </div>
      ) : null}
    </section>
  );
}

function SourceRow({ sourceId, onError }: { sourceId: string; onError: (m: string | null) => void }) {
  const { setStatus } = useAwai();
  const { object: s } = useOsdkObject(SearchSource, sourceId);
  const update = useRunAction(updateSearchSource);
  const remove = useRunAction(removeSearchSource);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  if (!s) return null;
  const label = SOURCE_LABELS[s.sourceKind ?? ""] ?? s.sourceKind;
  return (
    <li className="awai-card">
      <div className="app-row">
        <label className="app-grow">
          <input
            type="checkbox"
            checked={s.enabled !== false}
            onChange={async (e) => {
              const r = await update.run({ objectToModifyParameter: sourceId, enabled: e.target.checked, lastSyncedAt: nowIso() });
              if (r.ok) setStatus(`${s.displayName}を${e.target.checked ? "オン" : "オフ"}にしました。`);
              else onError(r.message ?? null);
            }}
          />
          <span>
            {s.displayName}
            <span className="awai-caption awai-muted"> · {label}</span>
          </span>
        </label>
        <button type="button" className="awai-button awai-button--text app-compact" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? "閉じる" : "中身"}
        </button>
        <button type="button" className="awai-button awai-button--text app-compact" aria-label={`${s.displayName}を外す`} onClick={() => setConfirming(true)}>
          外す
        </button>
      </div>
      {open ? <SourceDocuments sourceKind={s.sourceKind ?? ""} /> : null}
      {confirming ? (
        <ConfirmDialog
          title={`${s.displayName}を外しますか？`}
          detail="この場所から作った索引も消えます。元のメールやファイルは消えません。"
          confirmLabel="外す"
          onAnswer={async (ok) => {
            setConfirming(false);
            if (!ok) return;
            const r = await remove.run({ objectToDeleteParameter: sourceId });
            if (r.ok) setStatus(`${s.displayName}を外しました。`);
            else onError(r.message ?? null);
          }}
        />
      ) : null}
    </li>
  );
}

function SourceDocuments({ sourceKind }: { sourceKind: string }) {
  const { openApp } = useAwai();
  const docs = useOsdkFunction(documentsFromSource, { params: { sourceKind }, dependsOn: [Document] });
  const keys = (docs.data ?? []).map((d) => String(d.$primaryKey));
  const loaded = useOsdkObjects(Document, { where: { documentId: { $in: keys.length ? keys : ["-"] } }, orderBy: { title: "asc" } });
  if (docs.isLoading && !docs.data) return <p className="awai-muted">読み込み中…</p>;
  if (keys.length === 0) return <p className="awai-muted awai-caption">まだ何も索引にありません。</p>;
  return (
    <ul className="app-list" aria-label="この場所の中身">
      {(loaded.data ?? []).map((d) => {
        const target = openTargetFor(d as unknown as DocumentLike);
        return (
          <li key={d.documentId}>
            <button type="button" className="awai-button awai-button--text app-left" disabled={!target} onClick={() => target && void openApp(target)}>
              {d.title}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
