import type { QuickAction } from "./types.js";

const QUICK_ACTION_INSTRUCTIONS: Record<QuickAction, string> = {
  explain_simpler:
    "Explain the current part of the lesson again using simpler words, short sentences, and no jargon.",
  give_example: "Give one more concrete example of the idea in the current part of the lesson.",
  quiz_me: "Ask the learner one short question that checks whether they understood the current part of the lesson.",
  why_is_this: "Explain why this idea matters or why it works the way it does.",
  next_step: "Tell the learner, in one or two sentences, what they should focus on or do next in this lesson.",
  summarize: "Summarize the lesson so far in 2-3 short sentences.",
};

/**
 * Builds the grounded prompt sent to the model. The model is told, every
 * time, to answer only from the lesson text it is given and never to bring
 * in outside facts.
 */
export function buildTutorPrompt(options: {
  action: QuickAction;
  lessonTitle: string;
  lessonContext: string;
  currentSectionText?: string | undefined;
  learnerQuestion?: string | undefined;
}): string {
  const { action, lessonTitle, lessonContext, currentSectionText, learnerQuestion } = options;
  const parts = [
    "You are a tutor helping a learner inside one lesson.",
    "Answer using ONLY the lesson text below. Do not add facts that are not in it. " +
      "If the lesson text does not cover something, say so instead of guessing.",
    `Lesson: ${lessonTitle}`,
    `Lesson text:\n${lessonContext}`,
  ];
  if (currentSectionText) {
    parts.push(`The learner is currently looking at:\n${currentSectionText}`);
  }
  parts.push(`Task: ${QUICK_ACTION_INSTRUCTIONS[action]}`);
  if (learnerQuestion) {
    parts.push(`The learner also asked: ${learnerQuestion}`);
  }
  return parts.join("\n\n");
}
