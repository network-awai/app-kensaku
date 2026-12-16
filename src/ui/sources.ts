// Source kinds -> labels and the sibling app that owns the object.
import type { OpenTarget } from "../osdk/shell.js";

export const SOURCE_LABELS: Readonly<Record<string, string>> = {
  web: "ウェブ",
  local: "この端末",
  otegamiMessage: "メール",
  hozonFile: "ファイル",
  memoNote: "メモ",
  renrakusakiPerson: "連絡先",
};

export const SCOPE_LABELS: Readonly<Record<string, string>> = {
  apps: "アプリ",
  all: "すべて",
  web: "ウェブ",
  local: "この端末",
};

export interface DocumentLike {
  readonly sourceKind?: string;
  readonly sourceMessageId?: string;
  readonly sourceFileId?: string;
  readonly sourceNoteId?: string;
  readonly sourcePersonId?: string;
  readonly url?: string;
}

/** Where tapping a result goes: the app that owns the object (never an embedded copy). */
export function openTargetFor(doc: DocumentLike): OpenTarget | undefined {
  switch (doc.sourceKind) {
    case "otegamiMessage":
      return doc.sourceMessageId ? { app: "otegami", objectType: "Message", primaryKey: doc.sourceMessageId } : undefined;
    case "hozonFile":
      return doc.sourceFileId ? { app: "hozon", objectType: "File", primaryKey: doc.sourceFileId } : undefined;
    case "memoNote":
      return doc.sourceNoteId ? { app: "memo", objectType: "Note", primaryKey: doc.sourceNoteId } : undefined;
    case "renrakusakiPerson":
      return doc.sourcePersonId ? { app: "renrakusaki", objectType: "Person", primaryKey: doc.sourcePersonId } : undefined;
    case "web":
      return doc.url ? { app: "burauza", objectType: "Tab", text: doc.url } : undefined;
    default:
      return undefined;
  }
}

export function formatDateTime(iso: unknown): string {
  if (typeof iso !== "string") return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function dayLabel(iso: unknown, now = new Date()): string {
  if (typeof iso !== "string") return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(now) - start(d)) / 86_400_000);
  if (diff === 0) return "今日";
  if (diff === 1) return "昨日";
  return d.toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric", weekday: "short" });
}
