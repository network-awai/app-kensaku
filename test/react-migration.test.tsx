import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createSearchBroker, SEARCH_SELECTOR } from "../src/consent.js";
import { SearchScreen, type ScreenState } from "../src/screens/SearchScreen.js";

const labels: Record<ScreenState, string> = {
  loading: "検索結果を読み込んでいます。",
  empty: "まだ検索結果はありません。",
  denied: "検索結果を表示できません。",
  error: "検索結果を読み込めませんでした。",
  stale: "検索結果が古い可能性があります。",
  unknown: "検索結果の状態を確認できません。",
};

afterEach(cleanup);

describe("Kensaku React migration", () => {
  it.each(Object.entries(labels) as Array<[ScreenState, string]>) ("renders the %s state distinctly", (state, label) => {
    render(<SearchScreen forcedState={state} />);
    expect(screen.getByRole("heading", { name: label })).toBeInTheDocument();
    expect(screen.getByText(state)).toBeInTheDocument();
  });

  it("does not show a zero count for an unconfirmed state", () => {
    render(<SearchScreen forcedState="unknown" />);
    expect(screen.queryByText(/0 件|0件/)).not.toBeInTheDocument();
  });

  it("declares web search through the canonical kotoba-client-runtime broker", () => {
    const operation = createSearchBroker(async () => ({ approved: true })).operations[0] as {
      consent: string;
      endpoint: { "browser-action": string };
    };
    expect(SEARCH_SELECTOR).toMatchObject({ capability: "awai.kensaku.web-search", service: "user-selected-web-search", operation: "search-web" });
    expect(operation.consent).toBe("each-operation");
    expect(operation.endpoint["browser-action"]).toBe("search");
  });
});

