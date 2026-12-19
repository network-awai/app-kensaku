import { KensakuScreen, type ScreenState } from "./KensakuScreen.js";
const meta = { title: "検索/KensakuScreen", component: KensakuScreen, args: { forcedState: "empty" as ScreenState }, parameters: { layout: "fullscreen" } };
export default meta;
const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];
export const LightAndDark = { render: () => <div>{(["light", "dark"] as const).flatMap((theme) => states.map((state) => <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}><KensakuScreen forcedState={state} /></div>))}</div> };

