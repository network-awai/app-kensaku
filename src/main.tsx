import "@osdk/react-components/styles.css";
import "@awai/ui/style.css";
import "../vendor/awai-ui/kotoba-client-consent.css";
import "./styles/app.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import { JOURNAL_KEY, openStore, SNAPSHOT_KEY } from "./awai-osdk/store.js";
import { LocalOsdkEngine } from "./osdk/generatedEngine.js";
const root = document.getElementById("root"); if (!root) throw new Error("Missing #root mount point"); document.documentElement.classList.add("awai-ui");
// On the device a save counts only once it is in the native journal file; localStorage reaches the disk seconds later (AWAI-4391).
const durable = await openStore(globalThis.localStorage, (globalThis as { __TAURI__?: { core?: { invoke?: (command: string, args?: Record<string, unknown>) => Promise<unknown> } } }).__TAURI__?.core?.invoke);
const engine = new LocalOsdkEngine(durable ? { ...durable, storageKey: JOURNAL_KEY } : { storage: globalThis.localStorage, storageKey: SNAPSHOT_KEY });
createRoot(root).render(<StrictMode><App client={engine.createOsdkClient()} engine={engine} /></StrictMode>);

