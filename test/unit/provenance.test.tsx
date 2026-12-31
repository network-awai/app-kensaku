// AWAI-4034 (KENSAKU-6.1-6.5): fetched date, plain-language ranking reason, and local-only status.
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App.js";
import { KensakuScreen, type ScreenState } from "../../src/KensakuScreen.js";
import { LocalOsdkEngine } from "../../src/osdk/generatedEngine.js";
import {
  formatFetchedAt,
  LOCAL_ONLY_BADGE,
  LOCAL_ONLY_NOTICE,
  LOCAL_ONLY_SAVE_HINT,
  MISSING_FETCHED_AT,
  MISSING_REASON,
  parseValidTimestamp,
} from "../../src/provenance.js";

afterEach(cleanup);

const WAIT = { timeout: 8000 };
const engineWith = (objects: unknown) =>
  new LocalOsdkEngine({
    storageKey: "k-prov",
    storage: {
      getItem: () => JSON.stringify({ schema: "awai.ontology.snapshot.v1", objects }),
      setItem: () => undefined,
    },
  });

async function renderReady(objects: unknown) {
  const engine = engineWith(objects);
  render(<App client={engine.createOsdkClient()} engine={engine} />);
  await waitFor(() => expect(document.querySelector('[data-state="ready"]')).toBeTruthy(), WAIT);
  return engine;
}

describe("parseValidTimestamp / formatFetchedAt", () => {
  it("formats valid UTC and offset ISO timestamps deterministically", () => {
    expect(parseValidTimestamp("2026-12-24T09:00:00.000Z")).toMatchObject({
      iso: "2026-12-24T09:00:00.000Z",
      label: "2026年12月24日",
    });
    expect(parseValidTimestamp("2026-12-24T23:30:00+09:00")).toMatchObject({
      iso: "2026-12-24T23:30:00+09:00",
      label: "2026年12月24日",
    });
    expect(formatFetchedAt("2026-12-24")).toEqual({
      iso: "2026-12-24",
      label: "2026年12月24日",
    });
  });

  it.each([
    undefined,
    null,
    "",
    "   ",
    "yesterday",
    "2026-02-30T00:00:00.000Z",
    "1970-01-01T00:00:00.000Z",
    "1970-01-01T09:00:00+09:00",
    "1970-01-01",
    "1969-12-31T23:59:59Z",
  ])("returns honest missing label without fabricating a date for %j", (value) => {
    expect(parseValidTimestamp(value)).toBeNull();
    const formatted = formatFetchedAt(value);
    expect(formatted).toEqual({ iso: null, label: MISSING_FETCHED_AT });
    expect(formatted.label).not.toContain("1970");
  });
});

describe("result provenance UI (AWAI-4034)", () => {
  it("shows formatted 取得日 from linked Document.indexedAt and <time dateTime> when present", async () => {
    await renderReady({
      SearchQuery: {
        q1: {
          queryId: "q1",
          queryText: "年末のメモ",
          filterExpression: "",
          resultCount: 1,
          egressPermitted: false,
          governanceStatus: "recorded",
          createdAt: "2026-12-20T09:00:00.000Z",
        },
      },
      Document: {
        d1: {
          documentId: "d1",
          title: "買い物メモ",
          queryId: "q1",
          signalId: "s1",
          indexedAt: "2026-12-24T09:00:00.000Z",
        },
      },
      RankingSignal: {
        s1: {
          signalId: "s1",
          signalType: "title_match",
          weight: 0.9,
          isActive: true,
          targetDocumentId: "d1",
        },
      },
    });
    const list = within(screen.getByRole("heading", { name: "検索結果" }).parentElement!);
    const rowButton = list.getByRole("button");
    expect(rowButton).toHaveTextContent("取得日: 2026年12月24日");
    const timeEl = rowButton.querySelector("time");
    expect(timeEl).toHaveAttribute("dateTime", "2026-12-24T09:00:00.000Z");
    expect(rowButton).toHaveTextContent("理由: タイトルとの一致");
    expect(rowButton).toHaveTextContent(`送信状態: ${LOCAL_ONLY_BADGE}`);

    const detailEl = screen.getByRole("heading", { name: "検索の詳細" }).parentElement!;
    const detailMeta = detailEl.querySelector(".app-detail-meta")!;
    expect(detailMeta).toHaveTextContent("取得日: 2026年12月24日");
    expect(detailMeta.querySelector("time")).toHaveAttribute("dateTime", "2026-12-24T09:00:00.000Z");
    expect(detailMeta).toHaveTextContent("理由: タイトルとの一致");
    expect(detailMeta).toHaveTextContent(`送信状態: ${LOCAL_ONLY_BADGE}`);
    const detailDocs = detailEl.querySelector(".app-detail-docs")!;
    expect(detailDocs).toHaveTextContent("買い物メモ");
    expect(detailDocs).toHaveTextContent("取得日: 2026年12月24日");
    expect(detailDocs).toHaveTextContent("理由: タイトルとの一致");
  });

  it("shows honest missing 取得日 and 理由 when absent, epoch 0, or signal inactive", async () => {
    await renderReady({
      SearchQuery: {
        q1: {
          queryId: "q1",
          queryText: "日付なしの検索",
          filterExpression: "",
          resultCount: 0,
          egressPermitted: false,
          governanceStatus: "recorded",
        },
        q2: {
          queryId: "q2",
          queryText: "エポックの検索",
          filterExpression: "",
          resultCount: 0,
          egressPermitted: false,
          governanceStatus: "recorded",
          createdAt: "1970-01-01T00:00:00.000Z",
        },
      },
      Document: {
        d1: {
          documentId: "d1",
          title: "古い記録",
          queryId: "q1",
          signalId: "s-off",
        },
      },
      RankingSignal: {
        "s-off": {
          signalId: "s-off",
          signalType: "title_match",
          weight: 0.8,
          isActive: false,
          targetDocumentId: "d1",
        },
      },
    });
    const list = within(screen.getByRole("heading", { name: "検索結果" }).parentElement!);
    const buttons = list.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button).toHaveTextContent(`取得日: ${MISSING_FETCHED_AT}`);
      expect(button).toHaveTextContent(`理由: ${MISSING_REASON}`);
      expect(button).toHaveTextContent(`送信状態: ${LOCAL_ONLY_BADGE}`);
      expect(button.querySelector("time")).toBeNull();
    }
    expect(document.body.textContent).not.toContain("1970");
    expect(document.body.textContent).not.toContain(String(new Date().getFullYear()));
  });

  it("explains filterExpression and matched search terms in plain Japanese and ranks exact match first", async () => {
    const user = userEvent.setup();
    await renderReady({
      SearchQuery: {
        q1: {
          queryId: "q1",
          queryText: "東京の天気予報",
          filterExpression: "notes",
          resultCount: 2,
          egressPermitted: false,
          createdAt: "2026-12-22T00:00:00.000Z",
        },
        q2: {
          queryId: "q2",
          queryText: "天気",
          filterExpression: "",
          resultCount: 1,
          egressPermitted: false,
          createdAt: "2026-12-23T00:00:00.000Z",
        },
      },
    });
    const list = within(screen.getByRole("heading", { name: "検索結果" }).parentElement!);
    expect(list.getAllByRole("button")[0]).toHaveTextContent("絞り込み条件（メモ）");

    await user.type(screen.getByLabelText("検索する言葉"), "天気");
    const filtered = list.getAllByRole("button");
    expect(filtered).toHaveLength(2);
    expect(filtered[0]).toHaveTextContent("天気");
    expect(filtered[0]).toHaveTextContent("検索語「天気」と完全一致");
    expect(filtered[1]).toHaveTextContent("東京の天気予報");
    expect(filtered[1]).toHaveTextContent("検索語「天気」に一致");
    expect(filtered[1]).toHaveTextContent("絞り込み条件（メモ）");
  });

  it("shows local-only transmission notice in empty, ready, and all forced states", async () => {
    const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];
    for (const state of states) {
      render(<KensakuScreen forcedState={state} />);
      expect(screen.getByRole("note", { name: "検索の送信状態" })).toHaveTextContent(LOCAL_ONLY_NOTICE);
      cleanup();
    }

    const emptyEngine = new LocalOsdkEngine({ storageKey: "k-empty" });
    render(<App client={emptyEngine.createOsdkClient()} engine={emptyEngine} />);
    await waitFor(() => expect(document.querySelector('[data-state="empty"]')).toBeTruthy(), WAIT);
    expect(screen.getByRole("note", { name: "検索の送信状態" })).toHaveTextContent(LOCAL_ONLY_NOTICE);
  });

  it("never leaks raw internal state words from RankingSignal or filterExpression", async () => {
    await renderReady({
      SearchQuery: {
        q1: {
          queryId: "q1",
          queryText: "安全な検索",
          filterExpression: "recorded",
          resultCount: 1,
          egressPermitted: false,
          governanceStatus: "recorded",
          createdAt: "2026-12-24T00:00:00.000Z",
        },
      },
      Document: {
        d1: {
          documentId: "d1",
          title: "記録文書",
          queryId: "q1",
          signalId: "s1",
          indexedAt: "2026-12-24T00:00:00.000Z",
        },
      },
      RankingSignal: {
        s1: {
          signalId: "s1",
          signalType: "active unknown ready",
          weight: 0.5,
          isActive: true,
          targetDocumentId: "d1",
        },
      },
    });
    expect(document.body.textContent).toContain("関連度の指標");
    expect(document.body.textContent).toContain("絞り込み条件あり");
    expect(document.body.textContent).not.toMatch(/ready|empty|loading|active|recorded|archived|unknown/);
  });

  it("shows local-only hint in dialog and renders today's 取得日 after saving", async () => {
    const user = userEvent.setup();
    const engine = new LocalOsdkEngine({ storageKey: "k-save" });
    render(<App client={engine.createOsdkClient()} engine={engine} />);
    await waitFor(() => expect(document.querySelector('[data-state="empty"]')).toBeTruthy(), WAIT);
    await user.click(screen.getAllByRole("button", { name: "検索する" })[0]!);
    const dialog = within(await screen.findByRole("dialog", { name: "検索する" }, WAIT));
    expect(dialog.getByText(LOCAL_ONLY_SAVE_HINT)).toBeInTheDocument();
    await user.type(dialog.getByRole("textbox"), "新しい検索");
    await user.click(dialog.getByRole("button", { name: "検索を記録する" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), WAIT);

    const savedRow = engine.list("SearchQuery")[0]!;
    const expected = formatFetchedAt(savedRow.createdAt);
    expect(expected.iso).not.toBeNull();
    const list = within(screen.getByRole("heading", { name: "検索結果" }).parentElement!);
    expect(list.getByRole("button")).toHaveTextContent(`取得日: ${expected.label}`);
    expect(list.getByRole("button")).toHaveTextContent(`送信状態: ${LOCAL_ONLY_BADGE}`);
  });
});
