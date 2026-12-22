import type { Lesson, LessonSection } from "@learnloop/schema";
import { LESSON_SECTION_ORDER } from "@learnloop/schema";
import { currentSection } from "./context.js";
import type { QuickAction, TutorRequest, TutorResponse } from "./types.js";

function textOf(section: LessonSection | undefined): string {
  if (!section) return "";
  if (section.type === "guided_practice" || section.type === "test") {
    return section.exercises.map((exercise) => exercise.prompt).join(" ");
  }
  return section.content;
}

function firstSentence(text: string): string {
  const match = /^[^.!?]*[.!?]/.exec(text.trim());
  return (match ? match[0] : text).trim();
}

function nextSectionAfter(lesson: Lesson, section: LessonSection | undefined): LessonSection | undefined {
  if (!section) return lesson.sections[0];
  const index = lesson.sections.findIndex((candidate) => candidate.id === section.id);
  return lesson.sections[index + 1];
}

/**
 * A mocked tutor with no model at all: every quick action is answered with a
 * deterministic transform of the lesson's own text. Used when the local
 * model is unavailable, and in tests.
 */
export function mockTutorReply(request: TutorRequest): TutorResponse {
  const { lesson, action } = request;
  const section = currentSection(lesson, request.currentSectionId);
  const sectionText = textOf(section);

  const replies: Record<QuickAction, () => string> = {
    explain_simpler: () =>
      sectionText ? `In simple terms: ${firstSentence(sectionText)}` : "This lesson doesn't cover that yet.",
    give_example: () => {
      const example = lesson.sections.find((candidate) => candidate.type === "example");
      return example
        ? `Here's an example from the lesson: ${textOf(example)}`
        : "The lesson doesn't have an extra example for this yet.";
    },
    quiz_me: () => {
      const practice = lesson.sections.find(
        (candidate) => candidate.type === "guided_practice" || candidate.type === "test",
      );
      if (practice && (practice.type === "guided_practice" || practice.type === "test")) {
        const exercise = practice.exercises[0];
        if (exercise) return exercise.prompt;
      }
      return sectionText ? `Quick check: ${firstSentence(sectionText)}` : "Let's review: what did you just read?";
    },
    why_is_this: () => {
      const why = lesson.sections.find((candidate) => candidate.type === "why_it_matters");
      return why ? why.content : "The lesson doesn't explain why directly, so stick to what it does say.";
    },
    next_step: () => {
      const next = nextSectionAfter(lesson, section);
      if (!next) return "You've reached the end of this lesson.";
      const label = LESSON_SECTION_ORDER.includes(next.type) ? next.type.replace(/_/g, " ") : next.type;
      return `Next up: ${label}.`;
    },
    summarize: () =>
      lesson.sections
        .filter((candidate) => candidate.type !== "guided_practice" && candidate.type !== "test")
        .map((candidate) => firstSentence(textOf(candidate)))
        .filter(Boolean)
        .join(" "),
  };

  return { action, reply: replies[action](), source: "mock" };
}
