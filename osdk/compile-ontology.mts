// Compiles one Maker entry file to Ontology IR JSON in a fresh process, the
// same way the maker CLI does, without spawning the CLI's .mjs entry.
// Usage: node compile-ontology.mts <input.mts> <output.json> [apiNamespace]
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { defineOntology } from "@osdk/maker";

const [input, output, apiNamespace = ""] = process.argv.slice(2);
if (!input || !output) throw new Error("usage: compile-ontology.mts <input> <output> [apiNamespace]");
const ir = await defineOntology(apiNamespace, async () => {
  await import(pathToFileURL(resolve(input)).href);
}, undefined);
await writeFile(output, JSON.stringify(ir, (key, value) => (key === "linkedInterfaces" ? undefined : value), 2));
