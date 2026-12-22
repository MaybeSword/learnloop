import type { DailyGoal } from "./goals.js";
import type { StreakState } from "./streak.js";

/**
 * Pure data describing a local notification to schedule. This package never calls a device API;
 * the host app (mobile/web) turns this into a real notification.
 */
export interface LocalNotification {
  id: string;
  title: string;
  body: string;
  /** ISO date-time the notification should fire. */
  scheduledFor: string;
}

/** A streak-at-risk reminder, if the learner hasn't been active today and still has a streak to lose. */
export function streakReminder(streak: StreakState, today: string, fireAt: string): LocalNotification | null {
  if (streak.currentLength === 0) return null;
  if (streak.lastActiveDate === today) return null;
  return {
    id: `streak-reminder-${streak.learnerId}-${today}`,
    title: "Your streak is waiting",
    body: `You're on a ${streak.currentLength}-day streak. Do one lesson today to keep it going.`,
    scheduledFor: fireAt,
  };
}

/** A daily-goal reminder, if the goal for `goal.date` has not yet been met. */
export function goalReminder(goal: DailyGoal, fireAt: string): LocalNotification | null {
  if (goal.earnedXp >= goal.targetXp) return null;
  const remaining = goal.targetXp - goal.earnedXp;
  return {
    id: `goal-reminder-${goal.learnerId}-${goal.date}`,
    title: "Today's goal is within reach",
    body: `${remaining} XP left to hit today's goal.`,
    scheduledFor: fireAt,
  };
}
