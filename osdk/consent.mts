// KOTOBA-164 consent scope: the scope an action needs is computed from
// reversibility, impact scope, external transmission and personal data.
// Fail-closed: a missing, stale, too-narrow or recipient-less consent rejects.
import type { ConsentProfile } from "./oac-spec.mts";

export const CONSENT_SCOPES = ["none", "implicit", "explicit", "explicitRecipient"] as const;
export type ConsentScope = (typeof CONSENT_SCOPES)[number];

/** A consent the user gave for one action. Records hold no personal data, only purpose and recipient ids. */
export interface ConsentGrant {
  readonly scope: ConsentScope;
  readonly purpose: string;
  readonly grantedAt: string;
  /** Opaque recipient ids (origins / object ids), never addresses or names. */
  readonly recipients?: readonly string[];
}

export const CONSENT_MAX_AGE_MS = 30 * 60 * 1000;

export function evaluateConsentScope(p: ConsentProfile): ConsentScope {
  if (p.externalTransmission && p.personalData) return "explicitRecipient";
  if (p.externalTransmission || p.impactScope === "external" || !p.reversible) return "explicit";
  if (p.personalData || p.impactScope === "workspace") return "implicit";
  return "none";
}

export function checkConsent(
  profile: ConsentProfile,
  grant: ConsentGrant | undefined,
  now: string,
): { readonly ok: true; readonly required: ConsentScope } | { readonly ok: false; readonly required: ConsentScope; readonly reason: string } {
  const required = evaluateConsentScope(profile);
  if (required === "none" || required === "implicit") return { ok: true, required };
  if (!grant) return { ok: false, required, reason: `KOTOBA-164 consent scope "${required}" required` };
  if (CONSENT_SCOPES.indexOf(grant.scope) < CONSENT_SCOPES.indexOf(required)) {
    return { ok: false, required, reason: `KOTOBA-164 consent scope "${grant.scope}" is narrower than "${required}"` };
  }
  if (!grant.purpose.trim()) return { ok: false, required, reason: "KOTOBA-164 consent purpose is empty" };
  const age = Date.parse(now) - Date.parse(grant.grantedAt);
  if (!Number.isFinite(age) || age < 0 || age > CONSENT_MAX_AGE_MS) {
    return { ok: false, required, reason: "KOTOBA-164 consent is stale or from the future" };
  }
  if (required === "explicitRecipient" && !(grant.recipients && grant.recipients.length > 0)) {
    return { ok: false, required, reason: "KOTOBA-164 consent must name the recipients" };
  }
  return { ok: true, required };
}
