// useOsdkAction with the two Awai rules on top:
//  1. KOTOBA-164: if the action's consent scope is explicit, show the consent
//     step first and record the answer for this one call;
//  2. VALIDATE_ONLY (validateAction) before VALIDATE_AND_EXECUTE (applyAction).
import type { ActionDefinition } from "@osdk/client";
import { useOsdkAction } from "@osdk/react";
import { useCallback } from "react";
import { useAwai, type ConsentRequest } from "./AwaiContext.js";

export interface RunResult {
  readonly ok: boolean;
  readonly cancelled?: boolean;
  readonly message?: string;
}

export type ConsentText = Omit<ConsentRequest, "actionApiName" | "scope">;

function messageOf(value: unknown): string | undefined {
  const v = value as { submissionCriteria?: Array<{ configuredFailureMessage?: string; message?: string }>; validation?: unknown } | undefined;
  const criteria = v?.submissionCriteria ?? (v?.validation as { submissionCriteria?: Array<{ configuredFailureMessage?: string }> } | undefined)?.submissionCriteria;
  const first = criteria?.find((c) => c.configuredFailureMessage || (c as { message?: string }).message);
  return first?.configuredFailureMessage ?? (first as { message?: string } | undefined)?.message;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useRunAction<A extends ActionDefinition<any>>(def: A) {
  const action = useOsdkAction(def);
  const { engine, askConsent } = useAwai();
  const run = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (params: any, consentText?: ConsentText): Promise<RunResult> => {
      const apiName = def.apiName;
      const runtimeParams = engine.toRuntimeParams(apiName, params as Record<string, unknown>);
      const scope = engine.requiredConsent(apiName, runtimeParams);
      if (scope === "explicit" || scope === "explicitRecipient") {
        const text: ConsentText = consentText ?? {
          title: "端末の外と通信します",
          detail: "この操作は端末の外にデータを送ります。",
          purpose: apiName,
        };
        const ok = await askConsent({ ...text, actionApiName: apiName, scope });
        if (!ok) return { ok: false, cancelled: true, message: "やめました。何も送っていません。" };
        engine.grantConsent(apiName, {
          scope,
          purpose: text.purpose,
          ...(text.recipients && text.recipients.length > 0 ? { recipients: [...text.recipients] } : {}),
        });
      }
      try {
        const validation = await action.validateAction(params);
        if (validation && (validation as { result?: string }).result === "INVALID") {
          return { ok: false, message: messageOf(validation) ?? "入力を確かめてください。" };
        }
        await action.applyAction(params);
        return { ok: true };
      } catch (err) {
        return { ok: false, message: messageOf((err as { validation?: unknown }).validation ?? err) ?? "操作できませんでした。" };
      }
    },
    [action, askConsent, def.apiName, engine],
  );
  return { run, isPending: action.isPending };
}

export function newId(prefix: string): string {
  const c = globalThis.crypto as Crypto | undefined;
  const raw = c?.randomUUID ? c.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${raw}`;
}

export const nowIso = () => new Date().toISOString();
