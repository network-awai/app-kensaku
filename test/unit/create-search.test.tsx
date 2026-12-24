import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { App } from "../../src/App.js";
import { LocalOsdkEngine } from "../../src/osdk/generatedEngine.js";

afterEach(cleanup);

it("saves a search from the screen", async () => {
  const engine = new LocalOsdkEngine({ storageKey: "t" });
  const user = userEvent.setup();
  render(<App client={engine.createOsdkClient()} engine={engine} />);
  await screen.findByText("検索はまだありません。");
  await user.type(screen.getByLabelText("検索する言葉"), "awai");
  await user.click(screen.getAllByRole("button", { name: "検索する" })[0]!);
  await user.click(await screen.findByRole("button", { name: "検索を記録する" }));
  await screen.findByText("検索するを作成しました。");
  expect(engine.list("SearchQuery")).toMatchObject([{ queryText: "awai", resultCount: 0 }]);
  expect(engine.auditLog.filter((entry) => entry.mode).map((entry) => [entry.mode, entry.result])).toEqual([["VALIDATE_ONLY", "VALID"], ["VALIDATE_AND_EXECUTE", "VALID"]]);
});
