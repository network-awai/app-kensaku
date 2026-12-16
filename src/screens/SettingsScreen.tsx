// 設定: how search works on this device — indexes, ranking, vector stores,
// search paths and the indexed documents — plus a synthetic sample loader.
import { useObservableClient, useOsdkClient, useOsdkObjects } from "@osdk/react";
import { useState, type ReactNode } from "react";
import {
  Document,
  RankingSignal,
  SearchIndex,
  SearchPath,
  SearchSource,
  VectorStore,
  createRankingSignal,
  createSearchIndex,
  createVectorStore,
  defineSearchPath,
  deleteRankingSignal,
  deleteSearchIndex,
  deleteSearchPath,
  deleteVectorStore,
  indexDocument,
  reindexVectorStore,
  removeDocument,
  updateDocument,
  updateRankingSignal,
  updateSearchIndex,
  updateSearchPath,
} from "@kensaku/osdk";
import { INDEX_KINDS, SEARCH_PATH_CLASSES, SIGNAL_KINDS } from "../../osdk/ontology-spec.mts";
import { MAIN_INDEX, loadSample } from "../osdk/kensaku.js";
import { useAwai } from "../ui/AwaiContext.js";
import { SOURCE_LABELS } from "../ui/sources.js";
import { newId, nowIso, useRunAction, type RunResult } from "../ui/useRunAction.js";

const INDEX_KIND_LABELS: Record<string, string> = { lexical: "言葉", vector: "意味（ベクトル）", hybrid: "言葉と意味" };
const INDEX_STATE_LABELS: Record<string, string> = { building: "作成中", ready: "使える", degraded: "一部だけ", retired: "使用終了" };
const SIGNAL_LABELS: Record<string, string> = { lexical: "言葉の一致", semantic: "意味の近さ", freshness: "新しさ", domainAuthority: "サイトの信頼", personal: "よく使うもの" };
const PATH_LABELS: Record<string, string> = { ivf: "IVF", ivfPq: "IVF+PQ", deprecated: "使われなくなった経路", compatOnly: "互換用" };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="awai-disclosure awai-card">
      <summary>{title}</summary>
      <div className="awai-stack">{children}</div>
    </details>
  );
}

function useReport() {
  const { setStatus } = useAwai();
  const [error, setError] = useState<string | null>(null);
  const report = (r: RunResult, ok: string) => {
    if (r.ok) {
      setError(null);
      setStatus(ok);
    } else if (!r.cancelled) setError(r.message ?? null);
  };
  return { error, report };
}

export function SettingsScreen() {
  const client = useOsdkClient();
  const observable = useObservableClient();
  const { setStatus } = useAwai();
  const [busy, setBusy] = useState(false);
  return (
    <section className="awai-stack" aria-labelledby="settings-title">
      <h1 id="settings-title" className="awai-heading">
        設定
      </h1>
      <IndexesSection />
      <SignalsSection />
      <VectorStoresSection />
      <PathsSection />
      <DocumentsSection />
      <div className="awai-card">
        <h2 className="awai-heading">サンプルデータ</h2>
        <p className="awai-caption awai-muted">試しに使うための作り物のメール・ファイル・メモ・連絡先を索引に入れます。本物のデータには触れません。</p>
        <button
          type="button"
          className="awai-button awai-button--tonal"
          aria-busy={busy}
          onClick={async () => {
            setBusy(true);
            const n = await loadSample(client);
          // The sample is written with the plain client; refresh what the screens show.
          await observable.invalidateAll();
            setBusy(false);
            setStatus(n > 0 ? `サンプルを${n}件入れました。` : "サンプルはもう入っています。");
          }}
        >
          サンプルデータを入れる
        </button>
      </div>
    </section>
  );
}

function IndexesSection() {
  const indexes = useOsdkObjects(SearchIndex, { orderBy: { name: "asc" } });
  const stores = useOsdkObjects(VectorStore, {});
  const create = useRunAction(createSearchIndex);
  const update = useRunAction(updateSearchIndex);
  const del = useRunAction(deleteSearchIndex);
  const { error, report } = useReport();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<string>("lexical");
  const [store, setStore] = useState("");
  return (
    <Section title="索引">
      <ul className="app-list">
        {(indexes.data ?? []).map((i) => (
          <li key={i.indexId} className="app-row">
            <span className="app-grow">
              {i.name}
              <span className="awai-caption awai-muted">
                {" "}
                · {INDEX_KIND_LABELS[i.kind ?? ""]} · {INDEX_STATE_LABELS[i.state ?? "ready"] ?? i.state} · {i.documentCount ?? 0}件
              </span>
            </span>
            <button type="button" className="awai-button awai-button--text app-compact" onClick={async () => report(await update.run({ objectToModifyParameter: i.indexId, state: "ready", lastBuiltAt: nowIso() }), `${i.name}を作り直しました。`)}>
              作り直す
            </button>
            <button type="button" className="awai-button awai-button--text app-compact" aria-label={`${i.name}を削除`} onClick={async () => report(await del.run({ objectToDeleteParameter: i.indexId }), `${i.name}を削除しました。`)}>
              削除
            </button>
          </li>
        ))}
      </ul>
      <form
        className="awai-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          report(await create.run({ indexId: newId("idx"), name: name.trim(), kind, ...(store ? { vectorStoreId: store } : {}) }), `索引「${name}」を作りました。`);
          setName("");
        }}
      >
        <div className="awai-field">
          <label htmlFor="idx-name">新しい索引の名前</label>
          <input id="idx-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={128} />
        </div>
        <div className="awai-field">
          <label htmlFor="idx-kind">種類</label>
          <select id="idx-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
            {INDEX_KINDS.map((k) => (
              <option key={k} value={k}>
                {INDEX_KIND_LABELS[k]}
              </option>
            ))}
          </select>
        </div>
        {kind !== "lexical" ? (
          <div className="awai-field">
            <label htmlFor="idx-store">ベクトルストア</label>
            <select id="idx-store" value={store} onChange={(e) => setStore(e.target.value)}>
              <option value="">選んでください</option>
              {(stores.data ?? []).map((s) => (
                <option key={s.entityId} value={s.entityId}>
                  {s.storeName}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <button type="submit" className="awai-button awai-button--tonal">
          索引を作る
        </button>
      </form>
      {error ? <p role="alert" className="awai-error">{error}</p> : null}
    </Section>
  );
}

function SignalsSection() {
  const signals = useOsdkObjects(RankingSignal, { orderBy: { name: "asc" } });
  const create = useRunAction(createRankingSignal);
  const update = useRunAction(updateRankingSignal);
  const del = useRunAction(deleteRankingSignal);
  const { error, report } = useReport();
  const [kind, setKind] = useState<string>("personal");
  return (
    <Section title="並べ方（ランキング）">
      <ul className="app-list">
        {(signals.data ?? []).map((s) => (
          <li key={s.signalId} className="app-row">
            <label className="app-grow">
              <input type="checkbox" checked={s.enabled !== false} onChange={async (e) => report(await update.run({ objectToModifyParameter: s.signalId, enabled: e.target.checked }), `${s.name}を${e.target.checked ? "使います" : "使いません"}。`)} />
              {s.name}
            </label>
            <label className="app-weight">
              <span className="awai-sr-only">{s.name}の重み</span>
              <input
                type="number"
                min={0}
                max={10}
                step={0.5}
                defaultValue={s.weight ?? 1}
                onBlur={async (e) => {
                  const w = Number(e.target.value);
                  if (w !== s.weight) report(await update.run({ objectToModifyParameter: s.signalId, weight: w }), `${s.name}の重みを${w}にしました。`);
                }}
              />
            </label>
            <button type="button" className="awai-button awai-button--text app-compact" aria-label={`${s.name}を削除`} onClick={async () => report(await del.run({ objectToDeleteParameter: s.signalId }), `${s.name}を削除しました。`)}>
              削除
            </button>
          </li>
        ))}
      </ul>
      <div className="app-row">
        <label htmlFor="sig-kind" className="awai-sr-only">
          加える並べ方
        </label>
        <select id="sig-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
          {SIGNAL_KINDS.map((k) => (
            <option key={k} value={k}>
              {SIGNAL_LABELS[k]}
            </option>
          ))}
        </select>
        <button type="button" className="awai-button awai-button--tonal app-compact" onClick={async () => report(await create.run({ signalId: newId("sig"), indexId: MAIN_INDEX, name: SIGNAL_LABELS[kind] ?? kind, kind, weight: 1, enabled: true }), `${SIGNAL_LABELS[kind]}を加えました。`)}>
          加える
        </button>
      </div>
      {error ? <p role="alert" className="awai-error">{error}</p> : null}
    </Section>
  );
}

function VectorStoresSection() {
  const stores = useOsdkObjects(VectorStore, { orderBy: { storeName: "asc" } });
  const paths = useOsdkObjects(SearchPath, {});
  const create = useRunAction(createVectorStore);
  const reindex = useRunAction(reindexVectorStore);
  const del = useRunAction(deleteVectorStore);
  const { error, report } = useReport();
  const [name, setName] = useState("");
  return (
    <Section title="ベクトルストア">
      <ul className="app-list">
        {(stores.data ?? []).map((s) => (
          <li key={s.entityId} className="app-row">
            <span className="app-grow">
              {s.storeName}
              <span className="awai-caption awai-muted"> · {s.dimensionCount}次元 · {s.state ?? "ready"}</span>
            </span>
            <button type="button" className="awai-button awai-button--text app-compact" onClick={async () => report(await reindex.run({ objectToModifyParameter: s.entityId, state: "ready", lastIndexedAt: nowIso() }), `${s.storeName}を索引し直しました。`)}>
              索引し直す
            </button>
            <button type="button" className="awai-button awai-button--text app-compact" aria-label={`${s.storeName}を削除`} onClick={async () => report(await del.run({ objectToDeleteParameter: s.entityId }), `${s.storeName}を削除しました。`)}>
              削除
            </button>
          </li>
        ))}
      </ul>
      <form
        className="app-row"
        onSubmit={async (e) => {
          e.preventDefault();
          const path = (paths.data ?? []).find((p) => p.isActive === true);
          report(await create.run({ entityId: newId("vs"), storeName: name.trim(), dimensionCount: 768, ...(path ? { searchPathId: path.entityId } : {}) }), `ベクトルストア「${name}」を作りました。`);
          setName("");
        }}
      >
        <label htmlFor="vs-name" className="awai-sr-only">
          ベクトルストアの名前
        </label>
        <input id="vs-name" placeholder="名前" value={name} onChange={(e) => setName(e.target.value)} required maxLength={128} />
        <button type="submit" className="awai-button awai-button--tonal app-compact">
          作る
        </button>
      </form>
      {error ? <p role="alert" className="awai-error">{error}</p> : null}
    </Section>
  );
}

function PathsSection() {
  const paths = useOsdkObjects(SearchPath, {});
  const define = useRunAction(defineSearchPath);
  const update = useRunAction(updateSearchPath);
  const del = useRunAction(deleteSearchPath);
  const { error, report } = useReport();
  const [expr, setExpr] = useState("");
  const [cls, setCls] = useState<string>("ivfPq");
  return (
    <Section title="検索の経路">
      <ul className="app-list">
        {(paths.data ?? []).map((p) => (
          <li key={p.entityId} className="app-row">
            <label className="app-grow">
              <input type="checkbox" checked={p.isActive === true} onChange={async (e) => report(await update.run({ objectToModifyParameter: p.entityId, isActive: e.target.checked, lastModified: nowIso() }), e.target.checked ? "経路を有効にしました。" : "経路を止めました。")} />
              <span>
                {p.pathExpression}
                <span className="awai-caption awai-muted"> · {PATH_LABELS[p.pathClass ?? ""]}</span>
              </span>
            </label>
            <button type="button" className="awai-button awai-button--text app-compact" aria-label={`${p.pathExpression}を削除`} onClick={async () => report(await del.run({ objectToDeleteParameter: p.entityId }), "経路を削除しました。")}>
              削除
            </button>
          </li>
        ))}
      </ul>
      <form
        className="awai-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          report(await define.run({ entityId: newId("path"), pathExpression: expr.trim(), pathClass: cls, isActive: false }), "経路を加えました。");
          setExpr("");
        }}
      >
        <div className="awai-field">
          <label htmlFor="path-expr">経路</label>
          <input id="path-expr" value={expr} onChange={(e) => setExpr(e.target.value)} required maxLength={512} placeholder="例: local:documents/ivf" />
        </div>
        <div className="awai-field">
          <label htmlFor="path-class">種類</label>
          <select id="path-class" value={cls} onChange={(e) => setCls(e.target.value)}>
            {SEARCH_PATH_CLASSES.filter((c) => c !== "deprecated").map((c) => (
              <option key={c} value={c}>
                {PATH_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="awai-button awai-button--tonal">
          経路を加える
        </button>
      </form>
      {error ? <p role="alert" className="awai-error">{error}</p> : null}
    </Section>
  );
}

function DocumentsSection() {
  const docs = useOsdkObjects(Document, { orderBy: { title: "asc" } });
  const sources = useOsdkObjects(SearchSource, {});
  const add = useRunAction(indexDocument);
  const update = useRunAction(updateDocument);
  const remove = useRunAction(removeDocument);
  const { error, report } = useReport();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("https://");
  const [snippet, setSnippet] = useState("");
  const web = (sources.data ?? []).find((s) => s.sourceKind === "web");
  return (
    <Section title="索引にある文書">
      <ul className="app-list">
        {(docs.data ?? []).map((d) => (
          <li key={d.documentId} className="app-row">
            <span className="app-grow">
              {d.title}
              <span className="awai-caption awai-muted"> · {SOURCE_LABELS[d.sourceKind ?? ""]} · {d.state === "stale" ? "古い" : "最新"}</span>
            </span>
            <button
              type="button"
              className="awai-button awai-button--text app-compact"
              onClick={async () => report(await update.run({ objectToModifyParameter: d.documentId, state: d.state === "stale" ? "indexed" : "stale", contentUpdatedAt: nowIso() }), d.state === "stale" ? "最新にしました。" : "古い印をつけました。")}
            >
              {d.state === "stale" ? "最新にする" : "古い印"}
            </button>
            <button type="button" className="awai-button awai-button--text app-compact" aria-label={`${d.title}を索引から外す`} onClick={async () => report(await remove.run({ objectToDeleteParameter: d.documentId }), `${d.title}を索引から外しました。`)}>
              外す
            </button>
          </li>
        ))}
      </ul>
      <form
        className="awai-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!web) return;
          report(
            await add.run({ documentId: newId("doc"), indexId: MAIN_INDEX, sourceId: web.sourceId, sourceKind: "web", title: title.trim(), url: url.trim(), ...(snippet.trim() ? { snippet: snippet.trim() } : {}), contentUpdatedAt: nowIso() }),
            `「${title}」を索引に入れました。`,
          );
          setTitle("");
          setSnippet("");
        }}
      >
        <h3 className="awai-heading">ウェブのページを索引に入れる</h3>
        <div className="awai-field">
          <label htmlFor="doc-title">題名</label>
          <input id="doc-title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={512} />
        </div>
        <div className="awai-field">
          <label htmlFor="doc-url">アドレス</label>
          <input id="doc-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} required maxLength={2048} />
        </div>
        <div className="awai-field">
          <label htmlFor="doc-snippet">説明（なくてもよい）</label>
          <textarea id="doc-snippet" value={snippet} onChange={(e) => setSnippet(e.target.value)} maxLength={2048} rows={2} />
        </div>
        <button type="submit" className="awai-button awai-button--tonal" disabled={!web}>
          索引に入れる
        </button>
      </form>
      {error ? <p role="alert" className="awai-error">{error}</p> : null}
    </Section>
  );
}
