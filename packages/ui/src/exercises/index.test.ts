import { describe, expect, it } from "vitest";
import { advancedExerciseRenderers } from "./index.js";

describe("advancedExerciseRenderers", () => {
  it("registers all five advanced exercise renderers keyed by type", () => {
    expect(Object.keys(advancedExerciseRenderers).sort()).toEqual([
      "case_study",
      "code_completion",
      "diagram",
      "math_input",
      "scenario",
    ]);

    for (const [type, renderer] of Object.entries(advancedExerciseRenderers)) {
      expect(renderer.type).toBe(type);
      expect(typeof renderer.grade).toBe("function");
      expect(typeof renderer.getHint).toBe("function");
    }
  });
});
