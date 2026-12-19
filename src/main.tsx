import "./styles/app.css";
import "@osdk/react-components/styles.css";
import "@awai/ui/style.css";
import "../vendor/awai-ui/kotoba-client-consent.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import { createKensakuEngine, setUpFirstStart } from "./osdk/kensaku.js";
import { createShellHost } from "./osdk/shell.js";

async function bootstrap() {
  const engine = createKensakuEngine(globalThis.localStorage);
  const client = engine.createOsdkClient();
  if (engine.isEmpty() && !engine.loadError) await setUpFirstStart(client);
  const shell = createShellHost();
  const launch = await shell.launchTarget();
  const root = document.getElementById("root");
  if (!root) throw new Error("Missing #root");
  document.documentElement.classList.add("awai-ui");
  createRoot(root).render(
    <StrictMode>
      <App client={client} engine={engine} shell={shell} initialQuery={launch?.text} />
    </StrictMode>,
  );
}

void bootstrap();
