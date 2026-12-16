// KOTOBA-164 consent step. Shown before any action whose consent scope is
// "explicit" or "explicitRecipient" (external transmission, irreversible, or
// personal data leaving the device). The answer is recorded for that one action.
import { useEffect, useRef } from "react";
import type { ConsentScope } from "../../osdk/consent.mts";

export interface ConsentRequest {
  readonly actionApiName: string;
  readonly scope: ConsentScope;
  /** What happens, in everyday words. */
  readonly title: string;
  readonly detail: string;
  /** Where the data goes (shown to the person; recorded only as opaque ids). */
  readonly recipients?: readonly string[];
  readonly purpose: string;
}

export function ConsentDialog({ request, onAnswer }: { request: ConsentRequest; onAnswer: (ok: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>("button[data-default]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onAnswer(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onAnswer]);
  return (
    <div className="app-scrim" role="presentation">
      <div ref={ref} className="app-dialog awai-card" role="alertdialog" aria-modal="true" aria-labelledby="consent-title" aria-describedby="consent-detail">
        <h2 id="consent-title" className="awai-heading">
          {request.title}
        </h2>
        <p id="consent-detail">{request.detail}</p>
        {request.recipients && request.recipients.length > 0 ? (
          <p className="awai-caption">
            送り先: <strong>{request.recipients.join("、")}</strong>
          </p>
        ) : null}
        <p className="awai-caption awai-muted">
          {request.scope === "explicitRecipient"
            ? "個人に関わる情報が端末の外に出ます。送り先を確かめてから決めてください。"
            : "端末の外と通信します。いつでもやめられます。"}
        </p>
        <div className="app-row app-row--end">
          <button type="button" className="awai-button awai-button--text" data-default onClick={() => onAnswer(false)}>
            やめる
          </button>
          <button type="button" className="awai-button awai-button--primary" onClick={() => onAnswer(true)}>
            同意して続ける
          </button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, detail, confirmLabel, onAnswer }: { title: string; detail: string; confirmLabel: string; onAnswer: (ok: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>("button[data-default]")?.focus();
  }, []);
  return (
    <div className="app-scrim" role="presentation">
      <div ref={ref} className="app-dialog awai-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title" className="awai-heading">
          {title}
        </h2>
        <p>{detail}</p>
        <div className="app-row app-row--end">
          <button type="button" className="awai-button awai-button--text" data-default onClick={() => onAnswer(false)}>
            やめる
          </button>
          <button type="button" className="awai-button awai-button--primary" data-destructive="true" onClick={() => onAnswer(true)}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
