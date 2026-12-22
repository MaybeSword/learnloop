import { describe, expect, it } from "vitest";
import { addGoalProgress, createDailyGoal, isGoalMet } from "../src/goals.js";

describe("daily goals", () => {
  it("is not met until target XP is earned", () => {
    const goal = createDailyGoal("l1", "2026-01-01", 30);
    expect(isGoalMet(goal)).toBe(false);
    const updated = addGoalProgress(goal, "2026-01-01", 30);
    expect(isGoalMet(updated)).toBe(true);
  });

  it("accumulates progress within the same day", () => {
    let goal = createDailyGoal("l1", "2026-01-01", 30);
    goal = addGoalProgress(goal, "2026-01-01", 10);
    goal = addGoalProgress(goal, "2026-01-01", 10);
    expect(goal.earnedXp).toBe(20);
  });

  it("resets progress when the date rolls over", () => {
    let goal = createDailyGoal("l1", "2026-01-01", 30);
    goal = addGoalProgress(goal, "2026-01-01", 30);
    goal = addGoalProgress(goal, "2026-01-02", 5);
    expect(goal.date).toBe("2026-01-02");
    expect(goal.earnedXp).toBe(5);
  });
});
