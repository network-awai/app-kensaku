import { SearchField } from "@awai/ui/react";
import type { ScreenState } from "./SearchScreen.js";

const meta = {
  title: "Kensaku/SearchField",
  component: SearchField,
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
            <SearchField id={`search-${theme}-${state}`} label="検索する言葉" value={state === "empty" ? "" : "旅行"} onInput={() => undefined} />
          </div>
        )),
      )}
    </div>
  ),
};

