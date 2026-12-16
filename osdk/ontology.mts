// Maker entry for the Kensaku user ontology (user data only).
// Source of truth: ontology-spec.mts. Repository-management types: ontology.repo-meta.mts.
import { buildOntology } from "./oac-maker.mts";
import { userOntologySpec } from "./ontology-spec.mts";

export const userOntology = buildOntology(userOntologySpec);
