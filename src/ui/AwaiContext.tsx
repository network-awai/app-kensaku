// App-wide context: the on-device engine (consent only — data goes through the
// OSDK client), the Awai Shell host, the consent step and a status line.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { ConsentScope } from "../../osdk/consent.mts";
import type { LocalOntologyEngine } from "../osdk/localEngine.js";
import { openResultMessage, type OpenTarget, type ShellHost } from "../osdk/shell.js";
import { ConsentDialog, type ConsentRequest } from "./ConsentDialog.js";

export interface AwaiContextValue {
  readonly engine: LocalOntologyEngine;
  readonly shell: ShellHost;
  /** Shows the KOTOBA-164 consent step; resolves true only when the person agrees. */
  askConsent(request: ConsentRequest): Promise<boolean>;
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
  const [request, setRequest] = useState<ConsentRequest | null>(null);
  const [status, setStatus] = useState("");
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const askConsent = useCallback((req: ConsentRequest) => {
    resolver.current?.(false);
    setRequest(req);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const finish = useCallback((ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setRequest(null);
  }, []);

  const openApp = useCallback(
    async (target: OpenTarget) => {
      const result = await shell.openApp(target);
      setStatus(openResultMessage(result, target.app));
    },
    [shell],
  );

  const value = useMemo<AwaiContextValue>(() => ({ engine, shell, askConsent, status, setStatus, openApp }), [engine, shell, askConsent, status, openApp]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {request ? <ConsentDialog request={request} onAnswer={finish} /> : null}
    </Ctx.Provider>
  );
}

export type { ConsentRequest, ConsentScope };
