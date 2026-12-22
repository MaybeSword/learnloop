export const DIFFICULTY_LEVELS = [1, 2, 3, 4, 5] as const;
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

const MIN_LEVEL: DifficultyLevel = 1;
const MAX_LEVEL: DifficultyLevel = 5;

export interface DifficultyState {
  level: DifficultyLevel;
  /** Length of the current correct streak; reset to 0 on any incorrect answer. */
  streak: number;
}

/** Every learner starts in the middle of the range with no streak. */
export function initialDifficulty(): DifficultyState {
  return { level: 3, streak: 0 };
}

function clamp(level: number): DifficultyLevel {
  return Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, level)) as DifficultyLevel;
}

/**
 * Step difficulty by one answer. Two correct answers in a row raise the level by
 * one and reset the streak; a single incorrect answer lowers it by one. This keeps
 * difficulty responsive to lapses but not swinging up on a single lucky guess.
 */
export function nextDifficulty(state: DifficultyState, correct: boolean): DifficultyState {
  if (!correct) {
    return { level: clamp(state.level - 1), streak: 0 };
  }
  const streak = state.streak + 1;
  if (streak >= 2) {
    return { level: clamp(state.level + 1), streak: 0 };
  }
  return { level: state.level, streak };
}
