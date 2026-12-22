import type { LearnerEvent } from "@learnloop/schema";

/** XP awarded per learner action. Kept small and fixed: no pay-to-boost, no multipliers for sale. */
export const XP_RULES = {
  exerciseCorrect: 10,
  exerciseIncorrect: 2,
  lessonCompleted: 25,
} as const;

export interface XpState {
  learnerId: string;
  totalXp: number;
}

export function createXpState(learnerId: string): XpState {
  return { learnerId, totalXp: 0 };
}

/** Pure XP earned for a single event; 0 for events that don't earn XP. */
export function xpForEvent(event: LearnerEvent): number {
  switch (event.type) {
    case "exercise_answered":
      return event.correct ? XP_RULES.exerciseCorrect : XP_RULES.exerciseIncorrect;
    case "lesson_completed":
      return XP_RULES.lessonCompleted;
    default:
      return 0;
  }
}

/** Apply an event's XP to a learner's running total. Returns a new state. */
export function applyXp(state: XpState, event: LearnerEvent): XpState {
  const gained = xpForEvent(event);
  if (gained === 0) return state;
  return { ...state, totalXp: state.totalXp + gained };
}
