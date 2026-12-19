// App-wide context: the on-device engine (data goes through the generated OSDK
// client), the Awai Shell host, and a status line. Consent is owned by the
// canonical kotoba-client-runtime broker in consent.ts.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { LocalOntologyEngine } from "../osdk/localEngine.js";
import { openResultMessage, type OpenTarget, type ShellHost } from "../osdk/shell.js";

export interface AwaiContextValue {
  readonly engine: LocalOntologyEngine;
  readonly shell: ShellHost;
  readonly status: string;
  setStatus(message: string): void;
  openApp(target: OpenTarget): Promise<void>;
}

const Ctx = createContext<AwaiContextValue | null>(null);

export function useAwai(): AwaiContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("AwaiProvider is missing");
  return v;
}

export function AwaiProvider({ engine, shell, children }: { engine: LocalOntologyEngine; shell: ShellHost; children: ReactNode }) {
  const [status, setStatus] = useState("");
  const openApp = useCallback(
    async (target: OpenTarget) => {
      const result = await shell.openApp(target);
      setStatus(openResultMessage(result, target.app));
    },
    [shell],
  );
  const value = useMemo<AwaiContextValue>(() => ({ engine, shell, status, setStatus, openApp }), [engine, shell, status, openApp]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

