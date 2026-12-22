import type { StreakState } from "./streak.js";
import type { XpState } from "./xp.js";

export interface Badge {
  id: string;
  name: string;
  description: string;
}

export interface BadgeContext {
  xp: XpState;
  streak: StreakState;
  lessonsCompleted: number;
}

interface BadgeRule extends Badge {
  earned: (ctx: BadgeContext) => boolean;
}

const BADGE_RULES: readonly BadgeRule[] = [
  {
    id: "first-lesson",
    name: "First Step",
    description: "Complete your first lesson.",
    earned: (ctx) => ctx.lessonsCompleted >= 1,
  },
  {
    id: "xp-100",
    name: "Century",
    description: "Earn 100 XP.",
    earned: (ctx) => ctx.xp.totalXp >= 100,
  },
  {
    id: "xp-1000",
    name: "Dedicated",
    description: "Earn 1000 XP.",
    earned: (ctx) => ctx.xp.totalXp >= 1000,
  },
  {
    id: "streak-3",
    name: "Warming Up",
    description: "Reach a 3-day streak.",
    earned: (ctx) => ctx.streak.currentLength >= 3,
  },
  {
    id: "streak-7",
    name: "Week Strong",
    description: "Reach a 7-day streak.",
    earned: (ctx) => ctx.streak.currentLength >= 7,
  },
  {
    id: "streak-30",
    name: "Month of Momentum",
    description: "Reach a 30-day streak.",
    earned: (ctx) => ctx.streak.currentLength >= 30,
  },
];

export const BADGES: readonly Badge[] = BADGE_RULES.map(({ earned: _earned, ...badge }) => badge);

/** Every badge currently earned, given the learner's state. Pure; no storage side effects. */
export function evaluateBadges(ctx: BadgeContext): Badge[] {
  return BADGE_RULES.filter((rule) => rule.earned(ctx)).map(({ earned: _earned, ...badge }) => badge);
}

/** Badges newly earned by `next` that were not present in `previous`. */
export function newlyEarnedBadges(previous: BadgeContext, next: BadgeContext): Badge[] {
  const before = new Set(evaluateBadges(previous).map((b) => b.id));
  return evaluateBadges(next).filter((b) => !before.has(b.id));
}
