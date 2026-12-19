import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { getSchemaSummary } from "./client.mts";
import { ONTOLOGY_RID } from "./constants.mts";
import { externals, links, objects } from "./ontology-spec.mts";

const osdkDir = import.meta.dirname;
const read = (rel: string) => readFileSync(join(osdkDir, rel), "utf8");

const REPO_MANAGEMENT_TYPES = [
  "McpComponent",
  "MigrationPlan",
  "MigrationEvent",
  "PublicationRecord",
  "WasmArtifact",
  "TestSuite",
  "ConformanceTestSuite",
  "DependencyFloor",
  "ModelProvenance",
  "BotProfile",
  "DeliveryPipeline",
  "TrustReceipt",
  "OtehonVerificationRun",
  "SurfaceArtifact",
];

describe("network-awai/app-kensaku ontology", () => {
  const summary = getSchemaSummary();

  it("matches the generated SDK manifest and the Kotoba OaC companion", () => {
    const manifest = JSON.parse(read("sdk-manifest.json")) as { ontologyRid: string; sdkTreeSha256: string; secondaryOntologies: Array<{ path: string }> };
    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.deepEqual(manifest.secondaryOntologies.map((s) => s.path), ["repo-meta/ontology.json"]);
    assert.equal(summary.kotobaOacPresent, true);
    const oac = read("ontology.oac.kotoba");
    assert.match(oac, /\(:schema-version "kotoba\/oac\/v1"\)/);
    for (const o of objects) assert.match(oac, new RegExp(`/${o.apiName}\\b`), `${o.apiName} missing from Kotoba companion`);
  });

  it("covers the Search core concepts as user object types", () => {
    for (const concept of [
      "SearchQuery",
      "Document",
      "SearchIndex",
      "RankingSignal",
      "SearchResult",
      "ResultPage",
      "SearchHistory",
      "SearchHistoryEntry",
      "SearchSource",
      "VectorStore",
      "SearchPath",
    ]) {
      assert.ok(summary.objectTypes.includes(concept), concept);
    }
    for (const o of objects) {
      assert.ok(o.properties[o.primaryKey]?.required, `${o.apiName} primary key is required`);
      assert.ok("createdAt" in o.properties && "updatedAt" in o.properties, `${o.apiName} has timestamps`);
    }
  });

  it("keeps repository-management types out of the user ontology", () => {
    for (const t of REPO_MANAGEMENT_TYPES) assert.ok(!summary.objectTypes.includes(t), `${t} is in the user ontology`);
    assert.deepEqual(summary.repoMeta.objectTypes.sort(), [
      "repometa.McpComponent",
      "repometa.MigrationPlan",
      "repometa.PublicationRecord",
      "repometa.WasmArtifact",
    ]);
    assert.ok(summary.repoMeta.actionTypes.every((a) => a.startsWith("repometa.")));
  });

  it("references sibling-app types by api name instead of copying them", () => {
    assert.deepEqual(summary.referencedObjectTypes.sort(), ["File", "Message", "Note", "Person"]);
    for (const ext of externals) {
      assert.ok(!summary.objectTypes.includes(ext.apiName), `${ext.apiName} must not be defined locally`);
      assert.ok(links.some((l) => l.one === ext.apiName && l.many === "Document"), `${ext.apiName} -> Document link`);
    }
    const ir = JSON.parse(read("ontology.json")) as { ontology: { linkTypes: Record<string, unknown> } };
    assert.equal(Object.keys(ir.ontology.linkTypes).length, links.length);
  });

  it("publishes the Functions as query types in the SDK metadata", () => {
    assert.deepEqual(summary.queryTypes.sort(), ["documentsFromSource", "search", "searchHistory", "suggestions"]);
  });

  it("keeps fixtures synthetic: no e-mail addresses, phone numbers or non-example URLs", () => {
    const fixtures = read("fixtures.mts");
    assert.doesNotMatch(fixtures, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    assert.doesNotMatch(fixtures, /\+\d[\d -]{8,}\d|\b0\d{1,3}-\d{2,4}-\d{4}\b/);
    for (const url of fixtures.match(/https:\/\/[^\s"']+/g) ?? []) assert.match(url, /^https:\/\/example\.org\//);
  });
});
