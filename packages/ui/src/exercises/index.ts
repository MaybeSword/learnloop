export type { Feedback, Renderer } from "../lesson/types.js";
export * from "./renderers/diagram.js";
export * from "./renderers/mathInput.js";
export * from "./renderers/codeCompletion.js";
export * from "./renderers/scenario.js";
export * from "./renderers/caseStudy.js";

import { diagramRenderer } from "./renderers/diagram.js";
import { mathInputRenderer } from "./renderers/mathInput.js";
import { codeCompletionRenderer } from "./renderers/codeCompletion.js";
import { scenarioRenderer } from "./renderers/scenario.js";
import { caseStudyRenderer } from "./renderers/caseStudy.js";

/** All advanced exercise renderers, keyed by exercise type, for a host to dispatch on. */
export const advancedExerciseRenderers = {
  diagram: diagramRenderer,
  math_input: mathInputRenderer,
  code_completion: codeCompletionRenderer,
  scenario: scenarioRenderer,
  case_study: caseStudyRenderer,
} as const;
