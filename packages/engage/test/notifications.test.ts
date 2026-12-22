import { describe, expect, it } from "vitest";
import { createDailyGoal, addGoalProgress } from "../src/goals.js";
import { createStreakState, recordActivity } from "../src/streak.js";
import { goalReminder, streakReminder } from "../src/notifications.js";

describe("streakReminder", () => {
  it("is null when the learner has no streak", () => {
    expect(streakReminder(createStreakState("l1"), "2026-01-02", "2026-01-02T20:00:00Z")).toBeNull();
  });

  it("is null once the learner has already been active today", () => {
    const { state } = recordActivity(createStreakState("l1"), "2026-01-01");
    expect(streakReminder(state, "2026-01-01", "2026-01-01T20:00:00Z")).toBeNull();
  });

  it("reminds the learner when their streak is at risk", () => {
    const { state } = recordActivity(createStreakState("l1"), "2026-01-01");
    const notification = streakReminder(state, "2026-01-02", "2026-01-02T20:00:00Z");
    expect(notification?.body).toContain("1-day streak");
  });
});

describe("goalReminder", () => {
  it("is null once the goal is met", () => {
    const goal = addGoalProgress(createDailyGoal("l1", "2026-01-01", 30), "2026-01-01", 30);
    expect(goalReminder(goal, "2026-01-01T20:00:00Z")).toBeNull();
  });

  it("reminds the learner of remaining XP", () => {
    const goal = addGoalProgress(createDailyGoal("l1", "2026-01-01", 30), "2026-01-01", 10);
    const notification = goalReminder(goal, "2026-01-01T20:00:00Z");
    expect(notification?.body).toContain("20 XP");
  });
});
