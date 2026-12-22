/** Where a piece of generated content's facts came from. */
export type ProvenanceLabel = "sourced" | "generated";

/** Result of checking one exercise's answer key. */
export interface AnswerKeyCheck {
  exerciseId: string;
  /** Whether the answer key appears supported by its grounding text (or by the CAS for math). */
  valid: boolean;
  /** "sourced" when a `sourceText` backed the claim, "generated" when the model had to invent it. */
  label: ProvenanceLabel;
  /** 0-1 confidence in `valid`. Low confidence forces `uncertain: true`. */
  confidence: number;
  /** Set when confidence is below the disclosure threshold: the claim should be flagged to the learner. */
  uncertain: boolean;
  /** Human-readable reason for the verdict, e.g. which term was missing or what the CAS computed. */
  reason: string;
}
