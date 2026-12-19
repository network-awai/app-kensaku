// useOsdkAction with VALIDATE_ONLY before VALIDATE_AND_EXECUTE. Consent is
// granted only by the canonical kotoba-client-runtime broker (see consent.ts).
import type { ActionDefinition } from "@osdk/client";
import { useOsdkAction } from "@osdk/react";
import { useCallback } from "react";

export interface RunResult {
  readonly ok: boolean;
  readonly cancelled?: boolean;
  readonly message?: string;
}

function messageOf(value: unknown): string | undefined {
  const v = value as { submissionCriteria?: Array<{ configuredFailureMessage?: string; message?: string }>; validation?: unknown } | undefined;
  const criteria = v?.submissionCriteria ?? (v?.validation as { submissionCriteria?: Array<{ configuredFailureMessage?: string }> } | undefined)?.submissionCriteria;
  const first = criteria?.find((c) => c.configuredFailureMessage || (c as { message?: string }).message);
  return first?.configuredFailureMessage ?? (first as { message?: string } | undefined)?.message;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useRunAction<A extends ActionDefinition<any>>(def: A) {
  const action = useOsdkAction(def);
  const run = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (params: any): Promise<RunResult> => {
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
    [action],
  );
  return { run, isPending: action.isPending };
}

export function newId(prefix: string): string {
  const c = globalThis.crypto as Crypto | undefined;
  const raw = c?.randomUUID ? c.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${raw}`;
}

export const nowIso = () => new Date().toISOString();
