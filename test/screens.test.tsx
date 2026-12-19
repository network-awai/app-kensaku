import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { renderApp } from "./harness.js";

afterEach(() => {
  for (const dialog of document.querySelectorAll(".kotoba-client-consent")) dialog.remove();
});

async function searchFor(text: string) {
  const user = userEvent.setup();
  const box = await screen.findByRole("combobox", { name: "検索する言葉" });
  await user.clear(box);
  await user.type(box, text);
  await user.click(screen.getByRole("button", { name: "検索する" }));
  return user;
}

describe("検索 screen", () => {
  it("suggests from titles and history while typing", async () => {
    await renderApp();
    const user = userEvent.setup();
    await user.type(await screen.findByRole("combobox", { name: "検索する言葉" }), "旅");
    const list = await screen.findByRole("listbox", { name: "候補" });
    expect(within(list).getByRole("option", { name: "旅行の写真を送ります" })).toBeInTheDocument();
  });

  it("shows results across sources and opens the source app", async () => {
    const { opened } = await renderApp();
    const user = await searchFor("打ち合わせ");
    const results = await screen.findByRole("list", { name: "検索結果" });
    await waitFor(() => expect(within(results).getAllByRole("button").length).toBeGreaterThanOrEqual(4));
    await user.click(await within(results).findByRole("button", { name: /打ち合わせ資料\.pdf（ファイル）を開く/ }));
    expect(opened.at(-1)).toEqual({ app: "hozon", objectType: "File", primaryKey: "file-sample-1" });
    await user.click(within(results).getByRole("button", { name: /来週の打ち合わせの日程（メール）を開く/ }));
    expect(opened.at(-1)).toEqual({ app: "otegami", objectType: "Message", primaryKey: "msg-sample-1" });
  });

  it("filters by kind with the search Function and opens people in renrakusaki", async () => {
    const { opened } = await renderApp();
    const user = await searchFor("打ち合わせ");
    await screen.findByRole("list", { name: "検索結果" });
    await user.click(screen.getByRole("button", { name: "連絡先" }));
    const people = await screen.findByRole("list", { name: "連絡先の結果" });
    await user.click(await within(people).findByRole("button", { name: /山田 花子（サンプル）（連絡先）を開く/ }));
    expect(opened.at(-1)).toEqual({ app: "renrakusaki", objectType: "Person", primaryKey: "person-sample-1" });
  });

  it("asks for consent before a web search and sends nothing when refused", async () => {
    const { engine } = await renderApp();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("radio", { name: "ウェブ" }));
    await user.type(screen.getByRole("combobox", { name: "検索する言葉" }), "旅行");
    await user.click(screen.getByRole("button", { name: "検索する" }));
    const dialog = await screen.findByRole("dialog", { name: "外部への送信の確認" });
    await user.click(within(dialog).getByRole("button", { name: "許可しない" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("何も送っていません");
    expect(engine.runtime.list("SearchQuery").length, "SearchQuery").toBe(0);
    await user.click(screen.getByRole("button", { name: "検索する" }));
    const second = await screen.findByRole("dialog", { name: "外部への送信の確認" });
    const allow = within(second).getByRole("button", { name: "許可する" });
    await waitFor(() => expect(allow).toBeEnabled(), { timeout: 2_000 });
    await user.click(allow);
    const results = await screen.findByRole("list", { name: "検索結果" });
    expect(await within(results).findByRole("button", { name: /旅行の持ち物リスト（ウェブ）を開く/ })).toBeInTheDocument();
    const receipt = engine.runtime.getReceipts().find((r) => r.actionApiName === "run-query");
    expect(receipt?.consentScope).toBe("explicit");
  });

  it("deletes a query with its results", async () => {
    const { engine } = await renderApp();
    const user = await searchFor("買い物");
    await screen.findByRole("list", { name: "検索結果" });
    await user.click(screen.getByRole("button", { name: "この検索を削除" }));
    await waitFor(() => expect(engine.runtime.list("SearchQuery").length, "SearchQuery").toBe(0));
    expect(engine.runtime.list("SearchResult").length, "SearchResult").toBe(0);
  });
});

describe("履歴 screen", () => {
  it("lists searches by day, deletes one, pauses and clears all", async () => {
    const { engine } = await renderApp();
    await searchFor("旅行");
    await screen.findByRole("list", { name: "検索結果" });
    await searchFor("買い物");
    await screen.findByText("「買い物」の結果");
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "履歴" }));
    const today = await screen.findByRole("region", { name: "今日" });
    expect(await within(today).findByRole("button", { name: "「旅行」をもう一度検索" })).toBeInTheDocument();
    await user.click(within(today).getByRole("button", { name: "「旅行」を履歴から削除" }));
    await waitFor(() => expect(within(today).queryByRole("button", { name: "「旅行」をもう一度検索" })).not.toBeInTheDocument());
    await user.click(screen.getByRole("checkbox", { name: "検索を履歴に残さない" }));
    await waitFor(() => expect(engine.runtime.list("SearchHistory")[0]?.paused).toBe(true));
    await user.selectOptions(screen.getByRole("combobox", { name: "履歴を残す期間" }), "30");
    await waitFor(() => expect(engine.runtime.list("SearchHistory")[0]?.retentionDays).toBe(30));
    await user.click(screen.getByRole("button", { name: "すべて削除" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "すべて削除" }));
    await screen.findByText("まだ検索履歴はありません。");
    expect(engine.runtime.list("SearchHistoryEntry").length, "SearchHistoryEntry").toBe(0);
  });

  it("searches again from history", async () => {
    await renderApp();
    await searchFor("旅行");
    await screen.findByRole("list", { name: "検索結果" });
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "履歴" }));
    await user.click(await screen.findByRole("button", { name: "「旅行」をもう一度検索" }));
    expect(await screen.findByText("「旅行」の結果")).toBeInTheDocument();
  });
});

describe("検索する場所 screen", () => {
  it("turns a source off, lists what it holds, opens it, removes and adds it", async () => {
    const { engine, opened } = await renderApp();
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "検索する場所" }));
    const mail = await screen.findByRole("checkbox", { name: /メール/ });
    await user.click(mail);
    await waitFor(() => expect(engine.runtime.get("SearchSource", "src-mail")?.enabled).toBe(false));
    const notesRow = (await screen.findByRole("checkbox", { name: /メモ/ })).closest("li")!;
    await user.click(within(notesRow).getByRole("button", { name: "中身" }));
    const inside = await within(notesRow).findByRole("list", { name: "この場所の中身" });
    await user.click(await within(inside).findByRole("button", { name: "買い物メモ" }));
    expect(opened.at(-1)).toEqual({ app: "memo", objectType: "Note", primaryKey: "note-sample-1" });
    await user.click(within(notesRow).getByRole("button", { name: "メモを外す" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "外す" }));
    await waitFor(() => expect(engine.runtime.get("SearchSource", "src-notes")).toBeUndefined());
    expect(engine.runtime.list("Document").some((d) => d.sourceKind === "memoNote")).toBe(false);
    await user.selectOptions(await screen.findByRole("combobox", { name: "場所を加える" }), "memoNote");
    await user.click(screen.getByRole("button", { name: "加える" }));
    await waitFor(() => expect(engine.runtime.list("SearchSource").some((s) => s.sourceKind === "memoNote")).toBe(true));
  });
});

describe("設定 screen", () => {
  it("manages indexes, ranking, vector stores, paths and documents", async () => {
    const { engine } = await renderApp({ sample: false });
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "設定" }));
    const open = async (name: string) => {
      const summary = await screen.findByText(name, { selector: "summary" });
      await user.click(summary);
      return summary.closest("details")!;
    };
    const paths = await open("検索の経路");
    await user.type(within(paths).getByRole("textbox", { name: "経路" }), "local:documents/ivf");
    await user.click(await within(paths).findByRole("button", { name: "経路を加える" }));
    const pathBox = await within(paths).findByRole("checkbox", { name: /local:documents\/ivf/ });
    await user.click(pathBox);
    await waitFor(() => expect(engine.runtime.list("SearchPath")[0]?.isActive).toBe(true));

    const stores = await open("ベクトルストア");
    await user.type(within(stores).getByRole("textbox", { name: "ベクトルストアの名前" }), "意味の索引");
    await user.click(await within(stores).findByRole("button", { name: "作る" }));
    await within(stores).findByText("意味の索引");
    await user.click(await within(stores).findByRole("button", { name: "索引し直す" }));
    await waitFor(() => expect(engine.runtime.list("VectorStore")[0]?.lastIndexedAt).toBeTruthy());

    const indexes = await open("索引");
    await user.type(within(indexes).getByRole("textbox", { name: "新しい索引の名前" }), "意味");
    await user.selectOptions(within(indexes).getByRole("combobox", { name: "種類" }), "vector");
    await user.selectOptions(within(indexes).getByRole("combobox", { name: "ベクトルストア" }), engine.runtime.list("VectorStore")[0]!.entityId as string);
    await user.click(await within(indexes).findByRole("button", { name: "索引を作る" }));
    await waitFor(() => expect(engine.runtime.list("SearchIndex").length, "SearchIndex").toBe(2));
    await user.click((await within(indexes).findAllByRole("button", { name: "作り直す" }))[0]!);
    await user.click(await within(indexes).findByRole("button", { name: "意味を削除" }));
    await waitFor(() => expect(engine.runtime.list("SearchIndex").length, "SearchIndex").toBe(1));
    await user.click(await within(stores).findByRole("button", { name: "意味の索引を削除" }));
    await waitFor(() => expect(engine.runtime.list("VectorStore").length, "VectorStore").toBe(0));
    await user.click(await within(paths).findByRole("button", { name: "local:documents/ivfを削除" }));
    await waitFor(() => expect(engine.runtime.list("SearchPath").length, "SearchPath").toBe(0));

    const signals = await open("並べ方（ランキング）");
    await user.click(await within(signals).findByRole("button", { name: "加える" }));
    await within(signals).findByRole("checkbox", { name: "よく使うもの" });
    await user.click(await within(signals).findByRole("checkbox", { name: "新しさ" }));
    await waitFor(() => expect(engine.runtime.get("RankingSignal", "sig-fresh")?.enabled).toBe(false));
    const weight = within(signals).getByRole("spinbutton", { name: "言葉の一致の重み" });
    fireEvent.change(weight, { target: { value: "2" } });
    fireEvent.blur(weight);
    await waitFor(() => expect(engine.runtime.get("RankingSignal", "sig-lexical")?.weight).toBe(2));
    await user.click(await within(signals).findByRole("button", { name: "よく使うものを削除" }));
    await waitFor(() => expect(engine.runtime.list("RankingSignal").length, "RankingSignal").toBe(2));

    const docs = await open("索引にある文書");
    await user.type(within(docs).getByRole("textbox", { name: "題名" }), "雨の日の過ごし方");
    const url = within(docs).getByRole("textbox", { name: "アドレス" });
    await user.clear(url);
    await user.type(url, "https://example.org/rainy");
    await user.click(await within(docs).findByRole("button", { name: "索引に入れる" }));
    await within(docs).findByText("雨の日の過ごし方");
    await user.click(await within(docs).findByRole("button", { name: "古い印" }));
    await within(docs).findByRole("button", { name: "最新にする" });
    await user.click(await within(docs).findByRole("button", { name: "雨の日の過ごし方を索引から外す" }));
    await waitFor(() => expect(engine.runtime.list("Document").length, "Document").toBe(0));
  }, 60_000);

  it("loads the synthetic sample through actions", async () => {
    const { engine } = await renderApp({ sample: false });
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "設定" }));
    await user.click(await screen.findByRole("button", { name: "サンプルデータを入れる" }));
    await screen.findByText("サンプルを10件入れました。");
    expect(engine.runtime.list("Document").length, "Document").toBe(10);
  });

  it("starts with a query handed over by another app", async () => {
    await renderApp({ initialQuery: "旅行" });
    expect(await screen.findByText("「旅行」の結果")).toBeInTheDocument();
  });
});

describe("handed over while running", () => {
  it("searches the words another app sends when the app comes back to the front", async () => {
    const { pending } = await renderApp();
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "履歴" }));
    pending.push({ objectType: "SearchQuery", text: "打ち合わせ" });
    fireEvent(window, new Event("focus"));
    const results = await screen.findByRole("list", { name: "検索結果" });
    expect(await within(results).findByRole("button", { name: /打ち合わせ資料\.pdf（ファイル）を開く/ })).toBeInTheDocument();
  });
});
