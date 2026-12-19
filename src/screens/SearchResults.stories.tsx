import { Card, Heading, Status } from "@awai/ui/react";
import type { ScreenState } from "./SearchScreen.js";

const meta = {
  title: "Kensaku/SearchResults",
  component: Card,
  parameters: { layout: "padded" },
};

export default meta;

const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];

export const LightAndDark = {
  render: () => (
    <div>
      {(["light", "dark"] as const).flatMap((theme) =>
        states.map((state) => (
          <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}>
            <Card>
              <Heading level={2}>検索結果</Heading>
              <Status>{state === "empty" ? "まだ検索結果はありません。" : state === "loading" ? "検索結果を読み込んでいます。" : state === "unknown" ? "状態を確認できません。" : state}</Status>
            </Card>
          </div>
        )),
      )}
    </div>
  ),
};

