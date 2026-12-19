// Kensaku's web-search hand-off, behind the canonical kotoba-client-runtime broker.
// The broker owns the consent dialog, allow arming, and one-time approval.
import {
  createClientConsentHost,
  createClientOperationBroker,
  type ClientOperationBroker,
} from "../vendor/awai-ui/kotoba-client-runtime.js";

export const SEARCH_SELECTOR = Object.freeze({
  capability: "awai.kensaku.web-search",
  service: "user-selected-web-search",
  operation: "search-web",
});

export function searchOperation() {
  return Object.freeze({
    ...SEARCH_SELECTOR,
    consent: "each-operation",
    "data-categories": Object.freeze(["search-query"]),
    endpoint: Object.freeze({ "browser-action": "search", recipient: "user-selected-app" }),
    disclosure: Object.freeze({
      recipient: "利用者がこの端末で選ぶウェブ検索先",
      country: "JP",
      data: Object.freeze(["検索する言葉"]),
      "special-care": false,
      purpose: "検索する言葉をウェブ検索に送る",
      frequency: "one-time",
    }),
  });
}

export function createSearchBroker(onApprove: (payload: { queryText: string }) => Promise<unknown>): ClientOperationBroker {
  const operation = searchOperation();
  const descriptor = Object.freeze({
    schema: "kotoba.app.client-runtime.v1",
    target: "browser",
    profile: "restricted-wasm-v1",
    entry: "index.html",
    "local-state": { adapter: "memory", schema: "awai.kensaku.consent.v1", version: 1 },
    workers: [],
    operations: [operation],
  });
  return createClientOperationBroker({
    runtime: descriptor,
    requestedCapabilities: [SEARCH_SELECTOR.capability],
    approvedOperations: descriptor.operations,
    hostSupportedOperations: [[SEARCH_SELECTOR.capability, SEARCH_SELECTOR.service, SEARCH_SELECTOR.operation]],
    consentHost: createClientConsentHost(),
    browserAdapters: {
      [SEARCH_SELECTOR.service]: {
        [SEARCH_SELECTOR.operation]: async ({ payload }: { payload: { queryText: string } }) => onApprove(payload),
      },
    },
  });
}

export async function searchThroughCanonicalConsent(queryText: string, onApprove: (payload: { queryText: string }) => Promise<unknown>) {
  const broker = createSearchBroker(onApprove);
  return broker.invoke(SEARCH_SELECTOR, { queryText });
}

