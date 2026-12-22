import { daysBetween } from "./date.js";

export interface StreakState {
  learnerId: string;
  currentLength: number;
  longestLength: number;
  lastActiveDate: string | null;
  /** Freezes the learner currently holds; they cover one missed day each, never sold or billed. */
  freezesAvailable: number;
  freezesUsed: number;
}

export const DEFAULT_MAX_FREEZES = 2;

export function createStreakState(learnerId: string): StreakState {
  return {
    learnerId,
    currentLength: 0,
    longestLength: 0,
    lastActiveDate: null,
    freezesAvailable: DEFAULT_MAX_FREEZES,
    freezesUsed: 0,
  };
}

export type StreakOutcome = "started" | "extended" | "same_day" | "broken" | "saved_by_freeze";

export interface StreakResult {
  state: StreakState;
  outcome: StreakOutcome;
}

/**
 * Record activity on `activeDate` ("YYYY-MM-DD"). A one-day gap is covered automatically by a
 * freeze if one is available; a gap of two or more days always breaks the streak.
 */
export function recordActivity(state: StreakState, activeDate: string): StreakResult {
  if (state.lastActiveDate === null) {
    return {
      state: { ...state, currentLength: 1, longestLength: Math.max(1, state.longestLength), lastActiveDate: activeDate },
      outcome: "started",
    };
  }

  const gap = daysBetween(state.lastActiveDate, activeDate);

  if (gap <= 0) {
    return { state, outcome: "same_day" };
  }

  if (gap === 1) {
    const currentLength = state.currentLength + 1;
    return {
      state: { ...state, currentLength, longestLength: Math.max(currentLength, state.longestLength), lastActiveDate: activeDate },
      outcome: "extended",
    };
  }

  const freezeDays = gap - 1;
  if (freezeDays <= state.freezesAvailable) {
    const currentLength = state.currentLength + 1;
    return {
      state: {
        ...state,
        currentLength,
        longestLength: Math.max(currentLength, state.longestLength),
        lastActiveDate: activeDate,
        freezesAvailable: state.freezesAvailable - freezeDays,
        freezesUsed: state.freezesUsed + freezeDays,
      },
      outcome: "saved_by_freeze",
    };
  }

  return {
    state: { ...state, currentLength: 1, longestLength: state.longestLength, lastActiveDate: activeDate },
    outcome: "broken",
  };
}

/** Grant more freezes (e.g. a weekly free allotment). Never a purchase. */
export function grantStreakFreeze(state: StreakState, count = 1): StreakState {
  return { ...state, freezesAvailable: state.freezesAvailable + count };
}
