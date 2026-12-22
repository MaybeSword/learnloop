import type { GenerateLessonRequest } from "@learnloop/content";

/**
 * Builds the grounding prompt for a model-backed provider. The instruction
 * is deliberately narrow: restructure and explain the given source text,
 * never invent facts the source doesn't contain.
 */
export function buildLessonPrompt(request: GenerateLessonRequest): string {
  const grounding = request.sourceText
    ? `Base every fact strictly on this source text. Do not add facts it does not contain:\n"""\n${request.sourceText}\n"""`
    : "No source text was provided; keep content generic and avoid specific claims you cannot verify.";

  return [
    `You are writing one short lesson on "${request.conceptTitle}" titled "${request.lessonTitle}".`,
    grounding,
    "Produce JSON matching the given schema exactly: an intro, why-it-matters, and example paragraph, " +
      "a guided-practice list of multiple-choice questions the learner can succeed at after reading the above, " +
      "a test list of multiple-choice questions that checks the same material, a feedback paragraph, and an " +
      "application paragraph suggesting how to use this in real life.",
    "Return only the JSON object, with no extra commentary.",
  ].join("\n\n");
}

/** Appends a correction note describing why the previous attempt was rejected. */
export function buildRepairPrompt(originalPrompt: string, errorMessage: string): string {
  return (
    `${originalPrompt}\n\nYour previous response was invalid JSON for the required schema. ` +
    `Validation error: ${errorMessage}\nReturn a corrected JSON object only, matching the schema exactly.`
  );
}
