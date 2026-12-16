import { createKensakuRuntime, getSchemaSummary } from "./client.mts";

const cmd = process.argv[2] ?? "inspect";

if (cmd === "inspect" || cmd === "summary") {
  console.log(JSON.stringify({ ok: true, command: cmd, schema: getSchemaSummary() }, null, 2));
} else if (cmd === "validate") {
  const runtime = createKensakuRuntime();
  const dryRun = runtime.validateOnly("define-search-path", {
    entityId: `validate-${Date.now()}`,
    pathExpression: "risingwave:vertex_wet_chunk_pq/ivf",
    pathClass: "ivfPq",
    isActive: false,
  });
  if (!dryRun.ok) {
    console.error(JSON.stringify(dryRun, null, 2));
    process.exit(1);
  }
  console.log(JSON.stringify({ ok: true, command: "validate", mode: "VALIDATE_ONLY", dryRun }, null, 2));
} else {
  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}
