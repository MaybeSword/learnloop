import type { Exercise, Lesson, LessonSection } from "@learnloop/schema";
import { isUnsupportedInteractiveType, type GradeResult } from "./grading";

export interface LessonFlowState {
  sectionIndex: number;
  maxUnlockedIndex: number;
  results: Record<string, GradeResult | undefined>;
  completed: boolean;
}

export interface AdvanceFlowResult {
  state: LessonFlowState;
  advanced: boolean;
  blockedBy: Exercise[];
}

export function createInitialFlowState(): LessonFlowState {
  return {
    sectionIndex: 0,
    maxUnlockedIndex: 0,
    results: {},
    completed: false,
  };
}

/**
 * Returns every exercise in a section that has an interactive submission
 * control in the static web companion. Read-only preview types (diagram,
 * math_input, code_completion) are excluded so learners are never soft-locked,
 * while still counting as incorrect in `computeTestScore`.
 */
export function getRequiredExercises(section: LessonSection | undefined): Exercise[] {
  if (!section || !("exercises" in section) || !section.exercises) {
    return [];
  }
  return section.exercises.filter((exercise) => !isUnsupportedInteractiveType(exercise.type));
}

export function getMissingSubmissions(
  section: LessonSection | undefined,
  results: Record<string, GradeResult | undefined>,
): Exercise[] {
  return getRequiredExercises(section).filter((exercise) => results[exercise.id] === undefined);
}

export function canAdvanceSection(
  section: LessonSection | undefined,
  results: Record<string, GradeResult | undefined>,
): boolean {
  return getMissingSubmissions(section, results).length === 0;
}

/**
 * Attempts to advance one step or finish the lesson. Refuses to advance when
 * any interactive exercise in the current section has not yet been submitted.
 */
export function advanceLessonFlow(lesson: Lesson, state: LessonFlowState): AdvanceFlowResult {
  const currentSection = lesson.sections[state.sectionIndex];
  if (!currentSection) {
    return { state, advanced: false, blockedBy: [] };
  }

  const blockedBy = getMissingSubmissions(currentSection, state.results);
  if (blockedBy.length > 0) {
    return { state, advanced: false, blockedBy };
  }

  const isLastSection = state.sectionIndex === lesson.sections.length - 1;
  if (isLastSection) {
    return {
      state: { ...state, completed: true },
      advanced: true,
      blockedBy: [],
    };
  }

  const nextIndex = state.sectionIndex + 1;
  return {
    state: {
      ...state,
      sectionIndex: nextIndex,
      maxUnlockedIndex: Math.max(state.maxUnlockedIndex, nextIndex),
    },
    advanced: true,
    blockedBy: [],
  };
}
