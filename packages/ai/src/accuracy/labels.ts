import type { ProvenanceLabel } from "./types.js";

/**
 * A claim is "sourced" when it was grounded in retrieved/user-supplied text
 * before generation (per the AI strategy in docs/swarm-plan.md: "ground in
 * sources first, ask the model only to restructure"). With no `sourceText`
 * the model had to recall the fact on its own, so it is "generated" and
 * must carry extra scrutiny (CAS for math, uncertainty disclosure for prose).
 */
export function labelClaim(sourceText: string | undefined): ProvenanceLabel {
  return sourceText && sourceText.trim().length > 0 ? "sourced" : "generated";
}
