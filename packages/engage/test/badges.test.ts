import { describe, expect, it } from "vitest";
import { evaluateBadges, newlyEarnedBadges, type BadgeContext } from "../src/badges.js";
import { createStreakState } from "../src/streak.js";
import { createXpState } from "../src/xp.js";

function ctx(overrides: Partial<BadgeContext> = {}): BadgeContext {
  return {
    xp: createXpState("l1"),
    streak: createStreakState("l1"),
    lessonsCompleted: 0,
    ...overrides,
  };
}

describe("evaluateBadges", () => {
  it("earns nothing for a fresh learner", () => {
    expect(evaluateBadges(ctx())).toEqual([]);
  });

  it("earns the first-lesson badge after one lesson", () => {
    const badges = evaluateBadges(ctx({ lessonsCompleted: 1 }));
    expect(badges.map((b) => b.id)).toContain("first-lesson");
  });

  it("earns XP badges at the right thresholds", () => {
    const low = evaluateBadges(ctx({ xp: { learnerId: "l1", totalXp: 100 } }));
    expect(low.map((b) => b.id)).toContain("xp-100");
    expect(low.map((b) => b.id)).not.toContain("xp-1000");

    const high = evaluateBadges(ctx({ xp: { learnerId: "l1", totalXp: 1000 } }));
    expect(high.map((b) => b.id)).toEqual(expect.arrayContaining(["xp-100", "xp-1000"]));
  });

  it("earns streak badges at the right thresholds", () => {
    const badges = evaluateBadges(ctx({ streak: { ...createStreakState("l1"), currentLength: 7 } }));
    expect(badges.map((b) => b.id)).toEqual(expect.arrayContaining(["streak-3", "streak-7"]));
    expect(badges.map((b) => b.id)).not.toContain("streak-30");
  });
});

describe("newlyEarnedBadges", () => {
  it("reports only badges earned since the previous state", () => {
    const before = ctx({ xp: { learnerId: "l1", totalXp: 50 } });
    const after = ctx({ xp: { learnerId: "l1", totalXp: 150 } });
    const gained = newlyEarnedBadges(before, after);
    expect(gained.map((b) => b.id)).toEqual(["xp-100"]);
  });

  it("reports nothing when no new badge is earned", () => {
    const state = ctx({ xp: { learnerId: "l1", totalXp: 150 } });
    expect(newlyEarnedBadges(state, state)).toEqual([]);
  });
});
