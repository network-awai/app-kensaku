// AWAI-4687: drives the real screen with the real on-device engine.
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App.js";
import { LocalOsdkEngine } from "../../src/osdk/generatedEngine.js";

afterEach(cleanup);
const WAIT = { timeout: 8000 };
const KEY = "searches";
const user = userEvent.setup();

function memoryStorage(initial?: string) {
  const map = new Map<string, string>(initial === undefined ? [] : [[KEY, initial]]);
  const storage = {
    full: false,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (storage.full) throw new Error("QuotaExceededError");
      map.set(key, value);
    },
  };
  return storage;
}
async function start(storage: ReturnType<typeof memoryStorage>, state: "empty" | "ready" | "error") {
  const engine = new LocalOsdkEngine({ storage, storageKey: KEY });
  render(<App client={engine.createOsdkClient()} engine={engine} />);
  await waitFor(() => expect(document.querySelector(`[data-state="${state}"]`)).toBeTruthy(), WAIT);
  return engine;
}
async function typeQuery(text: string) {
  await user.click(screen.getAllByRole("button", { name: "検索する" })[0]!);
  const dialog = within(await screen.findByRole("dialog", { name: "検索する" }, WAIT));
  await user.type(dialog.getByRole("textbox"), text);
  return { dialog, save: () => user.click(dialog.getByRole("button", { name: "検索を記録する" })) };
}
const list = () => within(screen.getByRole("heading", { name: "検索結果" }).parentElement!);
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), WAIT);

const UNREADABLE = [
  '{"objects":{"SearchQuery"',
  '{"schema":"awai.ontology.snapshot.v2","objects":{}}',
  '{"schema":"awai.ontology.snapshot.v1","items":[]}',
  '{"schema":"awai.ontology.snapshot.v1","objects":{"SearchQuery":{"q1":"text"}}}',
  "[]",
];

describe("recording a search (AWAI-4687)", () => {
  it("stores the search, shows it in the list and keeps it for the next start", async () => {
    const storage = memoryStorage();
    await start(storage, "empty");
    const { save } = await typeQuery("天気");
    await save();
    await closed();
    expect(await list().findByText("天気", {}, WAIT)).toBeInTheDocument();

    cleanup();
    await start(storage, "ready");
    expect(await list().findByText("天気", {}, WAIT)).toBeInTheDocument();
  });

  it("keeps the dialog and the text when saving fails, and saves once on retry", async () => {
    const storage = memoryStorage();
    const engine = await start(storage, "empty");
    const { dialog, save } = await typeQuery("天気");
    storage.full = true;
    await save();
    expect(await dialog.findByRole("alert", {}, WAIT)).toHaveTextContent("保存できませんでした。");
    expect(dialog.getByRole("textbox")).toHaveValue("天気");
    expect(engine.list("SearchQuery")).toEqual([]);
    storage.full = false;
    await save();
    await closed();
    expect(engine.list("SearchQuery").map((row) => row.queryText)).toEqual(["天気"]);
  });

  it.each(UNREADABLE)("says that stored data could not be read and keeps it: %s", async (stored) => {
    const storage = memoryStorage(stored);
    const engine = await start(storage, "error");
    expect(screen.getByRole("alert")).toHaveTextContent("保存内容を読めません。元のデータは保持し、上書きを停止しました。");
    expect(screen.queryByText("検索はまだありません。")).toBeNull();
    const { dialog, save } = await typeQuery("天気");
    await save();
    expect(await dialog.findByRole("alert", {}, WAIT)).toHaveTextContent("保存内容を読めないため、保存していません。");
    expect(dialog.getByRole("textbox")).toHaveValue("天気");
    expect(storage.getItem(KEY)).toBe(stored);
    expect(engine.list("SearchQuery")).toEqual([]);
  });
});
