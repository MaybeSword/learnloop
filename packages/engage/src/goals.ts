export interface DailyGoal {
  learnerId: string;
  date: string;
  targetXp: number;
  earnedXp: number;
}

export const DEFAULT_DAILY_GOAL_XP = 30;

export function createDailyGoal(learnerId: string, date: string, targetXp = DEFAULT_DAILY_GOAL_XP): DailyGoal {
  return { learnerId, date, targetXp, earnedXp: 0 };
}

/** Add XP earned toward a goal. If `date` differs from the goal's date, a fresh goal starts for that day. */
export function addGoalProgress(goal: DailyGoal, date: string, xp: number): DailyGoal {
  if (date !== goal.date) {
    return { ...goal, date, earnedXp: xp };
  }
  return { ...goal, earnedXp: goal.earnedXp + xp };
}

export function isGoalMet(goal: DailyGoal): boolean {
  return goal.earnedXp >= goal.targetXp;
}
