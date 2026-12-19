import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createKensakuRuntime, createRepoMetaRuntime } from "./client.mts";
import { checkConsent, evaluateConsentScope } from "./consent.mts";
import { actionCases, caseSetup, FIXED_NOW, fixedClock, metaCases, seed, webConsent, type Step } from "./fixtures.mts";
import { userOntologySpec } from "./ontology-spec.mts";
import { repoMetaOntologySpec } from "./repo-meta.spec.mts";
import type { OntologyRuntime } from "./runtime.mts";

const seeded = () => {
  const runtime = createKensakuRuntime({ now: fixedClock });
  seed(runtime);
  return runtime;
};
const apply = (runtime: OntologyRuntime, step: Step) => runtime.run(step.action, step.params, step.consent ? { consent: step.consent } : {});

describe("every user action has a valid and a rejected case", () => {
  it("covers all user actions", () => {
    assert.deepEqual(
      actionCases.map((c) => c.action).sort(),
      userOntologySpec.actions.map((a) => a.apiName).sort(),
    );
  });
  for (const c of actionCases) {
    it(`${c.action}: admits a valid payload and rejects an invalid one`, () => {
      const runtime = seeded();
      for (const step of caseSetup[c.action] ?? []) assert.equal(apply(runtime, step).ok, true, step.action);
      const ok = apply(runtime, c.valid);
      assert.equal(ok.ok, true, ok.reason);
      assert.equal(ok.receipt?.actionApiName, c.action);
      assert.equal(ok.receipt?.proposalOnly, true);
      const rejected = apply(seeded(), c.invalid);
      assert.equal(rejected.ok, false);
      assert.match(rejected.reason ?? "", c.invalid.reason);
    });
  }
});

describe("every repo-meta action has a valid and a rejected case", () => {
  it("covers all repo-meta actions", () => {
    assert.deepEqual(metaCases.map((c) => c.action).sort(), repoMetaOntologySpec.actions.map((a) => a.apiName).sort());
  });
  for (const c of metaCases) {
    it(`repometa.${c.action}`, () => {
      const runtime = createRepoMetaRuntime({ now: fixedClock });
      for (const step of c.setup) assert.equal(apply(runtime, step).ok, true, step.action);
      const ok = apply(runtime, c.valid);
      assert.equal(ok.ok, true, ok.reason);
      const rejected = apply(runtime, c.invalid);
      assert.equal(rejected.ok, false);
      assert.match(rejected.reason ?? "", c.invalid.reason);
    });
  }
});

describe("action semantics", () => {
  it("VALIDATE_AND_EXECUTE needs the VALIDATE_ONLY digest of the same payload", () => {
    const runtime = seeded();
    const params = { indexId: "idx-x", name: "X", kind: "lexical" };
    const dry = runtime.validateOnly("create-search-index", params);
    assert.equal(dry.ok, true);
    assert.equal(runtime.get("SearchIndex", "idx-x"), undefined);
    assert.equal(runtime.execute("create-search-index", params).ok, false);
    assert.equal(runtime.execute("create-search-index", { ...params, name: "Y" }, { validationDigest: dry.validationDigest }).ok, false);
    assert.equal(runtime.execute("create-search-index", params, { validationDigest: dry.validationDigest }).ok, true);
  });

  it("rejects secrets, credential keys and egressPermitted=true fail-closed", () => {
    const runtime = seeded();
    const base = { documentId: "doc-web-1" };
    assert.match(runtime.validateOnly("update-document", { ...base, token: "x" }).reason ?? "", /ADR-0093/);
    assert.match(
      runtime.validateOnly("update-document", { ...base, snippet: ["ghp", "syntheticTest00000000000000000"].join("_") }).reason ?? "",
      /ADR-0093/,
    );
    assert.match(runtime.validateOnly("update-document", { ...base, egressPermitted: true }).reason ?? "", /ADR-2608130100/);
  });

  it("rejects wrong types, enums and formats", () => {
    const runtime = seeded();
    assert.match(runtime.validateOnly("create-search-index", { indexId: "i", name: "n", kind: "graph" }).reason ?? "", /one of/);
    assert.match(runtime.validateOnly("create-search-index", { indexId: "bad id!", name: "n", kind: "lexical" }).reason ?? "", /invalid format/);
    assert.match(runtime.validateOnly("update-search-index", { indexId: "idx-main", lastBuiltAt: "yesterday" }).reason ?? "", /ISO-8601/);
    assert.match(runtime.validateOnly("update-ranking-signal", { signalId: "sig-lex", enabled: "yes" }).reason ?? "", /boolean/);
  });

  it("run-query materialises a result page, ranked results and a history entry", () => {
    const runtime = seeded();
    const page = runtime.get("ResultPage", "q-1:p1");
    assert.equal(page?.totalResults, 2);
    const results = runtime.list("SearchResult").filter((r) => r.queryId === "q-1").sort((a, b) => Number(a.rank) - Number(b.rank));
    assert.deepEqual(results.map((r) => r.documentId), ["doc-mail-1", "doc-file-1"]);
    assert.equal(runtime.get("SearchQuery", "q-1")?.state, "completed");
    assert.equal(runtime.get("SearchHistoryEntry", "q-1:h")?.queryText, "ontology");
  });

  it("paused history records no entry; clear-history removes older entries", () => {
    const runtime = seeded();
    assert.equal(runtime.run("update-search-history", { historyId: "hist-1", paused: true }).ok, true);
    assert.equal(runtime.run("run-query", { queryId: "q-2", queryText: "ontology", scope: "apps" }).ok, true);
    assert.equal(runtime.get("SearchHistoryEntry", "q-2:h"), undefined);
    assert.equal(runtime.run("clear-history", { historyId: "hist-1", clearedBefore: FIXED_NOW.replace("00:00:00", "00:00:30") }).ok, true);
    assert.equal(runtime.list("SearchHistoryEntry").length, 0);
  });

  it("removing a document or a source cascades to its results and index count", () => {
    const runtime = seeded();
    assert.equal(runtime.get("SearchIndex", "idx-main")?.documentCount, 6);
    assert.equal(runtime.run("remove-document", { documentId: "doc-mail-1" }).ok, true);
    assert.equal(runtime.list("SearchResult").some((r) => r.documentId === "doc-mail-1"), false);
    assert.equal(runtime.run("remove-search-source", { sourceId: "src-files" }).ok, true);
    assert.equal(runtime.get("Document", "doc-file-1"), undefined);
    assert.equal(runtime.get("SearchIndex", "idx-main")?.documentCount, 4);
  });

  it("delete-search-query removes its pages, results and history", () => {
    const runtime = seeded();
    assert.equal(runtime.run("delete-search-query", { queryId: "q-1" }).ok, true);
    assert.equal(runtime.get("ResultPage", "q-1:p1"), undefined);
    assert.equal(runtime.list("SearchResult").length, 0);
    assert.equal(runtime.get("SearchHistoryEntry", "q-1:h"), undefined);
  });
});

describe("KOTOBA-164 consent scope", () => {
  it("derives the scope from reversibility, impact, transmission and personal data", () => {
    const base = { reversible: true, impactScope: "self", externalTransmission: false, personalData: false } as const;
    assert.equal(evaluateConsentScope(base), "none");
    assert.equal(evaluateConsentScope({ ...base, personalData: true }), "implicit");
    assert.equal(evaluateConsentScope({ ...base, reversible: false }), "explicit");
    assert.equal(evaluateConsentScope({ ...base, externalTransmission: true, impactScope: "external" }), "explicit");
    assert.equal(evaluateConsentScope({ ...base, externalTransmission: true, personalData: true }), "explicitRecipient");
  });
  it("fails closed on stale, narrow, empty-purpose or recipient-less consent", () => {
    const ext = { reversible: true, impactScope: "external", externalTransmission: true, personalData: false } as const;
    assert.equal(checkConsent(ext, webConsent, FIXED_NOW).ok, true);
    assert.equal(checkConsent(ext, { ...webConsent, grantedAt: "2026-12-15T00:00:00.000Z" }, FIXED_NOW).ok, false);
    assert.equal(checkConsent(ext, { ...webConsent, scope: "implicit" }, FIXED_NOW).ok, false);
    assert.equal(checkConsent(ext, { ...webConsent, purpose: " " }, FIXED_NOW).ok, false);
    assert.equal(checkConsent({ ...ext, personalData: true }, { ...webConsent, scope: "explicitRecipient" }, FIXED_NOW).ok, false);
  });
});
