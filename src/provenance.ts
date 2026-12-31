// Provenance formatting and plain-language ranking reason helpers for Kensaku results (AWAI-4034).
// Structural types match the generated @kensaku/osdk object shapes without creating a second data model.

export const MISSING_FETCHED_AT = "不明 / 未記録";
export const MISSING_REASON = "理由の記録なし";
export const LOCAL_ONLY_NOTICE = "端末内検索・外部送信なし（入力や結果は外部に送信されません）";
export const LOCAL_ONLY_BADGE = "端末内検索・外部送信なし";
export const EGRESS_RECORDED_BADGE = "外部送信の記録あり（この端末では送信しません）";
export const LOCAL_ONLY_SAVE_HINT = "この検索は端末内だけに記録されます。外部には送信しません。";

export interface SearchQueryLike {
  readonly queryId: string;
  readonly queryText?: string;
  readonly filterExpression?: string;
  readonly resultCount?: number;
  readonly egressPermitted?: boolean;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface DocumentLike {
  readonly documentId: string;
  readonly title?: string;
  readonly sourceUri?: string;
  readonly queryId?: string;
  readonly signalId?: string;
  readonly indexedAt?: string;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface RankingSignalLike {
  readonly signalId: string;
  readonly signalType?: string;
  readonly weight?: number;
  readonly isActive?: boolean;
  readonly targetDocumentId?: string;
}

export interface LinkedDocumentProvenance {
  readonly documentId: string;
  readonly title: string;
  readonly fetchedAtIso: string | null;
  readonly fetchedAtLabel: string;
  readonly reasonLabel: string;
}

export interface ResultProvenance {
  readonly fetchedAtIso: string | null;
  readonly fetchedAtLabel: string;
  readonly reasonLabel: string;
  readonly transmissionLabel: string;
  readonly linkedDocuments: LinkedDocumentProvenance[];
}

interface ParsedTimestamp {
  readonly iso: string;
  readonly ms: number;
  readonly label: string;
}

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})(?:$|T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2}))$/;
const INTERNAL_WORD_RE = /\b(?:ready|empty|loading|active|recorded|archived|unknown|denied|stale|error|admitted|passed|blocked)\b/i;

const SIGNAL_TYPE_LABELS: Readonly<Record<string, string>> = {
  lexical: "検索語との一致",
  keyword: "検索語との一致",
  term_match: "検索語との一致",
  title: "タイトルとの一致",
  title_match: "タイトルとの一致",
  exact: "語句の完全一致",
  exact_match: "語句の完全一致",
  freshness: "取得日の新しさ",
  recency: "取得日の新しさ",
  semantic: "内容の近さ",
  vector: "内容の近さ",
  popularity: "よく開かれる項目",
  bm25: "本文での出現頻度",
};

const FILTER_LABELS: Readonly<Record<string, string>> = {
  apps: "アプリ内",
  local: "この端末内",
  all: "すべて",
  mail: "メール",
  otegamimessage: "メール",
  files: "ファイル",
  hozonfile: "ファイル",
  notes: "メモ",
  memonote: "メモ",
  contacts: "連絡先",
  renrakusakiperson: "連絡先",
};

export function parseValidTimestamp(value: unknown): ParsedTimestamp | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const match = ISO_RE.exec(trimmed);
  if (!match) return null;
  const yyyy = match[1]!;
  const mm = match[2]!;
  const dd = match[3]!;
  const year = Number(yyyy);
  const month = Number(mm);
  const day = Number(dd);
  const utcCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    utcCheck.getUTCFullYear() !== year ||
    utcCheck.getUTCMonth() !== month - 1 ||
    utcCheck.getUTCDate() !== day
  ) {
    return null;
  }
  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms) || ms <= 0) return null;
  return { iso: trimmed, ms, label: `${yyyy}年${mm}月${dd}日` };
}

export function formatFetchedAt(value: unknown): { iso: string | null; label: string } {
  const parsed = parseValidTimestamp(value);
  return parsed ? { iso: parsed.iso, label: parsed.label } : { iso: null, label: MISSING_FETCHED_AT };
}

export function signalTypeToJapanese(signalType: unknown): string | null {
  if (typeof signalType !== "string") return null;
  const trimmed = signalType.trim();
  if (!trimmed) return null;
  const mapped = SIGNAL_TYPE_LABELS[trimmed.toLowerCase()];
  if (mapped) return mapped;
  if (/[^\x00-\x7f]/.test(trimmed) && !INTERNAL_WORD_RE.test(trimmed)) return trimmed;
  return "関連度の指標";
}

export function filterExpressionToJapanese(expr: unknown): string | null {
  if (typeof expr !== "string") return null;
  const trimmed = expr.trim();
  if (!trimmed) return null;
  const mapped = FILTER_LABELS[trimmed.toLowerCase()];
  if (mapped) return `絞り込み条件（${mapped}）`;
  if (!INTERNAL_WORD_RE.test(trimmed)) return `条件「${trimmed}」で絞り込み`;
  return "絞り込み条件あり";
}

export function transmissionLabelFor(egressPermitted: unknown): string {
  return egressPermitted === true ? EGRESS_RECORDED_BADGE : LOCAL_ONLY_BADGE;
}

function uniqueTerms(searchInput: string): string[] {
  const trimmed = searchInput.trim();
  if (!trimmed) return [];
  const seen = new Set<string>();
  const terms: string[] = [];
  for (const part of trimmed.split(/\s+/)) {
    const lower = part.toLowerCase();
    if (lower && !seen.has(lower)) {
      seen.add(lower);
      terms.push(lower);
    }
  }
  return terms;
}

function pushUnique(target: string[], item: string | null): void {
  if (item && !target.includes(item)) target.push(item);
}

function firstValidTimestamp(candidates: readonly unknown[]): ParsedTimestamp | null {
  for (const candidate of candidates) {
    const parsed = parseValidTimestamp(candidate);
    if (parsed) return parsed;
  }
  return null;
}

function signalWeight(signal: RankingSignalLike): number {
  return typeof signal.weight === "number" && Number.isFinite(signal.weight) ? signal.weight : -Infinity;
}

function activeSignalsForDoc(doc: DocumentLike, allSignals: readonly RankingSignalLike[]): RankingSignalLike[] {
  return allSignals
    .filter(
      (signal) =>
        signal.isActive !== false &&
        ((Boolean(doc.signalId) && signal.signalId === doc.signalId) ||
          (Boolean(doc.documentId) && signal.targetDocumentId === doc.documentId)),
    )
    .sort((a, b) => signalWeight(b) - signalWeight(a));
}

export function matchSearchQueryRow(
  row: SearchQueryLike,
  linkedDocuments: readonly DocumentLike[],
  searchInput: string,
): { matched: boolean; score: number } {
  const trimmed = searchInput.trim();
  if (!trimmed) return { matched: true, score: 0 };
  const terms = uniqueTerms(trimmed);
  const queryLower = String(row.queryText ?? "").toLowerCase();
  const docTitlesLower = linkedDocuments.map((doc) => String(doc.title ?? "").toLowerCase());
  const allMatch = terms.every(
    (term) => queryLower.includes(term) || docTitlesLower.some((title) => title.includes(term)),
  );
  if (!allMatch) return { matched: false, score: 0 };
  const normalizedInput = trimmed.toLowerCase();
  if (queryLower === normalizedInput) return { matched: true, score: 3 };
  if (queryLower.startsWith(normalizedInput)) return { matched: true, score: 2 };
  if (terms.every((term) => queryLower.includes(term))) return { matched: true, score: 1 };
  return { matched: true, score: 0.5 };
}

export function buildResultProvenance(
  row: SearchQueryLike,
  allDocuments: readonly DocumentLike[],
  allSignals: readonly RankingSignalLike[],
  searchInput: string,
): ResultProvenance {
  const linkedDocs = allDocuments.filter((doc) => doc.queryId === row.queryId);
  const trimmedInput = searchInput.trim();
  const terms = uniqueTerms(trimmedInput);
  const queryLower = String(row.queryText ?? "").toLowerCase();

  let latestDocTs: ParsedTimestamp | null = null;
  const reasons: string[] = [];

  if (terms.length > 0) {
    if (queryLower === trimmedInput.toLowerCase()) {
      pushUnique(reasons, `検索語「${trimmedInput}」と完全一致`);
    } else {
      for (const term of terms) {
        if (queryLower.includes(term)) pushUnique(reasons, `検索語「${term}」に一致`);
      }
    }
  }

  const linkedDocuments: LinkedDocumentProvenance[] = linkedDocs.map((doc) => {
    const docTs = firstValidTimestamp([doc.indexedAt, doc.updatedAt, doc.createdAt]);
    if (docTs && (!latestDocTs || docTs.ms > latestDocTs.ms)) {
      latestDocTs = docTs;
    }
    const docTitle = String(doc.title ?? "無題の文書");
    const docTitleLower = docTitle.toLowerCase();
    const docReasons: string[] = [];
    for (const term of terms) {
      if (docTitleLower.includes(term)) {
        const label = `文書タイトルで「${term}」に一致`;
        pushUnique(docReasons, label);
        pushUnique(reasons, label);
      }
    }
    const docSignals = activeSignalsForDoc(doc, allSignals);
    for (const signal of docSignals) {
      const label = signalTypeToJapanese(signal.signalType);
      pushUnique(docReasons, label);
      pushUnique(reasons, label);
    }
    return {
      documentId: doc.documentId,
      title: docTitle,
      fetchedAtIso: docTs?.iso ?? null,
      fetchedAtLabel: docTs?.label ?? MISSING_FETCHED_AT,
      reasonLabel: docReasons.length > 0 ? docReasons.join("・") : MISSING_REASON,
    };
  });

  pushUnique(reasons, filterExpressionToJapanese(row.filterExpression));

  const rowTs = latestDocTs ?? firstValidTimestamp([row.updatedAt, row.createdAt]);
  return {
    fetchedAtIso: rowTs?.iso ?? null,
    fetchedAtLabel: rowTs?.label ?? MISSING_FETCHED_AT,
    reasonLabel: reasons.length > 0 ? reasons.join("・") : MISSING_REASON,
    transmissionLabel: transmissionLabelFor(row.egressPermitted),
    linkedDocuments,
  };
}
