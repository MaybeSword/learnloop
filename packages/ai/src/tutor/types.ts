import type { Lesson } from "@learnloop/schema";

/** The 6 quick actions available inside any lesson. */
export const QUICK_ACTIONS = [
  "explain_simpler",
  "give_example",
  "quiz_me",
  "why_is_this",
  "next_step",
  "summarize",
] as const;

export type QuickAction = (typeof QUICK_ACTIONS)[number];

export interface TutorRequest {
  lesson: Lesson;
  action: QuickAction;
  /** The section the learner is currently looking at, if any. */
  currentSectionId?: string;
  /** Free-text follow-up, used by "why_is_this" and "quiz_me" to focus the answer. */
  learnerQuestion?: string;
}

export interface TutorResponse {
  action: QuickAction;
  /** The tutor's reply, grounded in the lesson text only. */
  reply: string;
  /** Which provider produced the reply: the local model, or the mocked fallback. */
  source: "ollama" | "mock";
}

/** Something that can turn a grounded prompt into a reply. */
export interface TutorModelCall {
  (prompt: string): Promise<string>;
}
