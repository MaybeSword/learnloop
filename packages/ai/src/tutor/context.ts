import type { Lesson, LessonSection } from "@learnloop/schema";

/** Plain-text grounding content for one lesson section. */
function sectionText(section: LessonSection): string {
  switch (section.type) {
    case "intro":
    case "why_it_matters":
    case "example":
    case "feedback":
      return section.content;
    case "application":
      return section.content;
    case "guided_practice":
    case "test":
      return section.exercises.map((exercise) => exercise.prompt).join("\n");
  }
}

/**
 * Builds the grounding context the tutor may draw on: the lesson's own text,
 * and nothing else. This is what keeps every quick action's answer tied to
 * the lesson instead of the model's general knowledge.
 */
export function buildLessonContext(lesson: Lesson): string {
  return lesson.sections
    .map((section) => `[${section.type}]\n${sectionText(section)}`)
    .join("\n\n");
}

/** The section the learner is currently on, or the last teaching section before any test. */
export function currentSection(lesson: Lesson, currentSectionId?: string): LessonSection | undefined {
  if (currentSectionId) {
    const found = lesson.sections.find((section) => section.id === currentSectionId);
    if (found) return found;
  }
  return lesson.sections.find((section) => section.type !== "test") ?? lesson.sections[0];
}
