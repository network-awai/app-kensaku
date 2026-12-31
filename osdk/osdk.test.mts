import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { ACTION_BINDINGS, CROSS_ONTOLOGY_MODE, ONTOLOGY_RID, type ActionApiName } from "./constants.mts";
import { computeValidationDigest, createDomainOsdkRuntime, getSchemaSummary } from "./runtime.mts";

const osdkDir = import.meta.dirname;

describe("network-awai/app-kensaku Palantir OSDK & Kotoba OaC", () => {
  it("matches compiled ontology IR, generated SDK manifest, and Kotoba OaC companion", () => {
    const manifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
      ontologyRid: string;
      ontologySha256: string;
      sdkTreeSha256: string;
      fileCount: number;
    };
    const summary = getSchemaSummary();

    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.match(manifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.ok(manifest.fileCount >= 6);
    assert.ok(summary.objectTypes.length >= 3);
    assert.ok(summary.actionTypes.length >= 3);
    assert.ok(summary.linkTypes.length >= 2);
    assert.equal(summary.kotobaOacPresent, true);

    const oacTxt = readFileSync(join(osdkDir, "ontology.oac.kotoba"), "utf8");
    assert.match(oacTxt, /\(:schema-version "kotoba\/oac\/v1"\)/);

    if (CROSS_ONTOLOGY_MODE) {
      assert.equal(summary.interfaceTypes.length, 0, "Zero duplicate local interfaces in cross-ontology mode");
      assert.ok(summary.importedInterfaceTypes.includes("gov.DomainGovernedArtifact"));
      assert.ok(summary.importedObjectTypes.includes("gov.RepositoryAnchor"));
      assert.ok(summary.crossOntologyLinks.length >= 2, "Expected >= 2 cross-ontology defineLinks");
      assert.equal(summary.docsManifestPresent, true);
      assert.match(oacTxt, /\(:imports \[/);
    }
  });

  it("enforces VALIDATE_ONLY -> VALIDATE_AND_EXECUTE and Green-Cross fail-closed", () => {
    const runtime = createDomainOsdkRuntime();
    const firstAction = Object.keys(ACTION_BINDINGS)[0] as ActionApiName;
    const binding = ACTION_BINDINGS[firstAction];

    // Reject missing primary key fail-closed
    const badPk = runtime.executeAction(firstAction, "VALIDATE_ONLY", { egressPermitted: false });
    assert.equal(badPk.ok, false);

    // Reject egressPermitted=true fail-closed (ADR-2608130100)
    const badEgress = runtime.executeAction(firstAction, "VALIDATE_ONLY", {
      [binding.primaryKey]: "id-1",
      egressPermitted: true,
    });
    assert.equal(badEgress.ok, false);

    // Reject secret leak (ADR-0093)
    const badSecretKey = runtime.executeAction(firstAction, "VALIDATE_ONLY", {
      [binding.primaryKey]: "id-secret-key",
      egressPermitted: false,
      token: "synthetic-redacted-key",
    });
    assert.equal(badSecretKey.ok, false);

    const badSecretVal = runtime.executeAction(firstAction, "VALIDATE_ONLY", {
      [binding.primaryKey]: "id-secret-val",
      egressPermitted: false,
      note: ["ghp", "syntheticTest00000000000000000"].join("_"),
    });
    assert.equal(badSecretVal.ok, false);

    // Pass VALIDATE_ONLY then VALIDATE_AND_EXECUTE
    const payload: Record<string, unknown> = {
      [binding.primaryKey]: "id-valid-001",
      egressPermitted: false,
      executionMode: "VALIDATE_ONLY",
      governanceStatus: "admitted",
      createdAt: "2026-12-15T00:00:00.000Z",
    };
    const digest = computeValidationDigest(payload);
    payload.validationDigest = digest;

    const dry = runtime.executeAction(firstAction, "VALIDATE_ONLY", payload);
    assert.equal(dry.ok, true);
    assert.equal(runtime.listObjects(binding.objectType).length, 0);

    const exec = runtime.executeAction(firstAction, "VALIDATE_AND_EXECUTE", {
      ...payload,
      executionMode: "VALIDATE_AND_EXECUTE",
    });
    assert.equal(exec.ok, true);
    assert.equal(runtime.listObjects(binding.objectType).length, 1);

    // Reject duplicate execution idempotency violation
    const dup = runtime.executeAction(firstAction, "VALIDATE_AND_EXECUTE", payload);
    assert.equal(dup.ok, false);
  });

  it("preserves local-only provenance timestamps and ranking signals across SearchQuery, Document, and RankingSignal", () => {
    const runtime = createDomainOsdkRuntime();

    // Reject egressPermitted=true fail-closed on Document and RankingSignal as well
    assert.equal(
      runtime.executeAction("index-document", "VALIDATE_ONLY", {
        documentId: "doc-egress",
        title: "Forbidden",
        sourceUri: "local://doc-egress",
        contentHash: "sha256:00",
        egressPermitted: true,
      }).ok,
      false,
    );
    assert.equal(
      runtime.executeAction("update-ranking-signal", "VALIDATE_ONLY", {
        signalId: "sig-egress",
        signalType: "title_match",
        weight: 0.9,
        isActive: true,
        egressPermitted: true,
      }).ok,
      false,
    );

    const runValidated = (action: ActionApiName, base: Record<string, unknown>) => {
      const payload = { ...base, validationDigest: computeValidationDigest(base) };
      const dry = runtime.executeAction(action, "VALIDATE_ONLY", { ...payload, executionMode: "VALIDATE_ONLY" });
      assert.equal(dry.ok, true, `${action} VALIDATE_ONLY failed: ${dry.reason ?? ""}`);
      const exec = runtime.executeAction(action, "VALIDATE_AND_EXECUTE", {
        ...payload,
        executionMode: "VALIDATE_AND_EXECUTE",
      });
      assert.equal(exec.ok, true, `${action} VALIDATE_AND_EXECUTE failed: ${exec.reason ?? ""}`);
      return exec.record!;
    };

    const queryRecord = runValidated("create-search-query", {
      queryId: "q-prov-1",
      queryText: "年末のメモ",
      filterExpression: "notes",
      resultCount: 1,
      egressPermitted: false,
      governanceStatus: "admitted",
      createdAt: "2026-12-20T09:00:00.000Z",
    });
    const docRecord = runValidated("index-document", {
      documentId: "doc-prov-1",
      title: "買い物メモ",
      sourceUri: "local://notes/doc-prov-1",
      contentHash: "sha256:abc123",
      indexedAt: "2026-12-24T09:00:00.000Z",
      queryId: "q-prov-1",
      signalId: "sig-prov-1",
      egressPermitted: false,
      governanceStatus: "admitted",
      createdAt: "2026-12-24T09:00:00.000Z",
    });
    const signalRecord = runValidated("update-ranking-signal", {
      signalId: "sig-prov-1",
      signalType: "title_match",
      weight: 0.9,
      isActive: true,
      targetDocumentId: "doc-prov-1",
      egressPermitted: false,
      governanceStatus: "admitted",
      createdAt: "2026-12-24T09:00:00.000Z",
    });

    assert.equal(queryRecord.egressPermitted, false);
    assert.equal(queryRecord.createdAt, "2026-12-20T09:00:00.000Z");
    assert.equal(docRecord.egressPermitted, false);
    assert.equal(docRecord.indexedAt, "2026-12-24T09:00:00.000Z");
    assert.equal(docRecord.queryId, "q-prov-1");
    assert.equal(docRecord.signalId, "sig-prov-1");
    assert.equal(signalRecord.egressPermitted, false);
    assert.equal(signalRecord.signalType, "title_match");
    assert.equal(signalRecord.weight, 0.9);
    assert.equal(signalRecord.isActive, true);
    assert.equal(signalRecord.targetDocumentId, "doc-prov-1");
  });
});
