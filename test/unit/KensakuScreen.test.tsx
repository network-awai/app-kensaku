import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KensakuScreen, type ScreenState } from "../../src/KensakuScreen.js";
afterEach(cleanup);
const labels: Record<ScreenState, string> = { loading: "検索を読み込んでいます。", empty: "検索はまだありません。", denied: "検索を表示できません。", error: "検索を読み込めませんでした。", stale: "検索が古い可能性があります。", unknown: "検索の状態を確認できません。" };
describe("KensakuScreen states", () => { it.each(Object.entries(labels) as Array<[ScreenState, string]>)("renders %s distinctly", (state, label) => { render(<KensakuScreen forcedState={state} />); expect(screen.getByRole("heading", { name: label })).toBeTruthy(); expect(document.querySelector(`[data-state="${state}"]`)).toBeTruthy(); expect(screen.queryByText(state)).toBeNull(); }); it("has a retry control for error", () => { render(<KensakuScreen forcedState="error" />); expect(screen.getByRole("button", { name: "再読み込み" })).toBeTruthy(); }); });

