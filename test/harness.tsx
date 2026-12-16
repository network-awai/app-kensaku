// Test harness: the real generated OSDK client and @osdk/react hooks against
// the on-device engine with an in-memory store and synthetic data.
import { render } from "@testing-library/react";
import { App } from "../src/App.js";
import { createKensakuEngine, loadSample, setUpFirstStart } from "../src/osdk/kensaku.js";
import type { LaunchTarget, OpenTarget, ShellHost } from "../src/osdk/shell.js";

export function memoryStore() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), map: m };
}

export function fakeShell() {
  const opened: OpenTarget[] = [];
  const pending: LaunchTarget[] = [];
  const shell: ShellHost = {
    native: true,
    openApp: async (t) => {
      opened.push(t);
      return "opened";
    },
    launchTarget: async () => pending.shift() ?? null,
  };
  return { shell, opened, pending };
}

export async function setUp({ sample = true } = {}) {
  const store = memoryStore();
  const engine = createKensakuEngine(store);
  const client = engine.createOsdkClient();
  await setUpFirstStart(client);
  if (sample) await loadSample(client);
  return { store, engine, client };
}

export async function renderApp(opts: { sample?: boolean; initialQuery?: string } = {}) {
  const ctx = await setUp(opts);
  const { shell, opened, pending } = fakeShell();
  const view = render(<App client={ctx.client} engine={ctx.engine} shell={shell} initialQuery={opts.initialQuery} />);
  return { ...ctx, view, opened, pending };
}
