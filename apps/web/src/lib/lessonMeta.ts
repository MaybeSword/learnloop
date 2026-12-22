import {
  LESSON_SECTION_ORDER,
  type CourseSource,
  type ExerciseType,
  type Lesson,
  type LessonSectionType,
} from "@learnloop/schema";

export interface SectionMeta {
  type: LessonSectionType;
  label: string;
  shortLabel: string;
  description: string;
  phase: "teach" | "practice" | "assess" | "reflect";
}

export const SECTION_META: Record<LessonSectionType, SectionMeta> = {
  intro: {
    type: "intro",
    label: "Introduction",
    shortLabel: "Intro",
    description: "Build the plain-language definition before anything else.",
    phase: "teach",
  },
  why_it_matters: {
    type: "why_it_matters",
    label: "Why It Matters",
    shortLabel: "Why",
    description: "Connect the idea to a concrete reason to care.",
    phase: "teach",
  },
  example: {
    type: "example",
    label: "Worked Example",
    shortLabel: "Example",
    description: "Walk through one clear instance step by step.",
    phase: "teach",
  },
  guided_practice: {
    type: "guided_practice",
    label: "Guided Practice",
    shortLabel: "Practice",
    description: "Try the idea with hints and immediate feedback — no score penalty.",
    phase: "practice",
  },
  test: {
    type: "test",
    label: "Knowledge Check",
    shortLabel: "Test",
    description: "Check recall after the teaching steps are complete.",
    phase: "assess",
  },
  feedback: {
    type: "feedback",
    label: "Takeaway",
    shortLabel: "Feedback",
    description: "Distill the key mental model to keep.",
    phase: "reflect",
  },
  application: {
    type: "application",
    label: "Real-World Application",
    shortLabel: "Apply",
    description: "Notice or try the concept outside the screen.",
    phase: "reflect",
  },
};

export interface SourceMeta {
  source: CourseSource;
  label: string;
  description: string;
}

export const SOURCE_META: Record<CourseSource, SourceMeta> = {
  seeded: {
    source: "seeded",
    label: "Seeded · Offline",
    description: "Hand-reviewed open-licensed JSON loaded locally with no model call.",
  },
  template: {
    source: "template",
    label: "Template",
    description: "Deterministic exercises built from source text with no model call.",
  },
  ollama: {
    source: "ollama",
    label: "Local AI",
    description: "Generated locally via Ollama. Disabled in the static web companion.",
  },
  openai_compatible: {
    source: "openai_compatible",
    label: "BYO Endpoint",
    description: "Generated via an optional endpoint. Disabled in the static web companion.",
  },
};

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  mcq: "Multiple choice",
  true_false: "True / False",
  cloze: "Fill in the blank",
  matching: "Matching",
  ordering: "Ordering",
  short_answer: "Short answer",
  flashcard: "Flashcard",
  diagram: "Diagram",
  math_input: "Math input",
  code_completion: "Code completion",
  scenario: "Scenario",
  case_study: "Case study",
  numeric: "Numeric",
  free_text: "Reflection",
};

export function isTeachingSection(type: LessonSectionType): boolean {
  return type === "intro" || type === "why_it_matters" || type === "example";
}

export function getSectionStepNumber(type: LessonSectionType): number {
  return LESSON_SECTION_ORDER.indexOf(type) + 1;
}

export function countLessonExercises(lesson: Lesson): number {
  let count = 0;
  for (const section of lesson.sections) {
    if ("exercises" in section && section.exercises) {
      count += section.exercises.length;
    }
  }
  return count;
}

export function getLessonExerciseTypes(lesson: Lesson): ExerciseType[] {
  const seen = new Set<ExerciseType>();
  for (const section of lesson.sections) {
    if ("exercises" in section && section.exercises) {
      for (const exercise of section.exercises) {
        seen.add(exercise.type);
      }
    }
  }
  return Array.from(seen);
}
