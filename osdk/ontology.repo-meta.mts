// Maker entry for the app-kensaku repo-meta namespace ("repometa.").
// Source of truth: repo-meta.spec.mts. Compiled to repo-meta/ontology.json.
import { buildOntology } from "./oac-maker.mts";
import { repoMetaOntologySpec } from "./repo-meta.spec.mts";

export const repoMetaOntology = buildOntology(repoMetaOntologySpec);
