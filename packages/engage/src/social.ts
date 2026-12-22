/**
 * Leagues and friend challenges are opt-in data models only: no leaderboard UI, no server calls,
 * no notifications of their own. Every learner starts fully private; nothing here shares data
 * unless the learner has explicitly turned it on.
 */

export interface SocialPrivacy {
  /** Off by default: the learner must opt in before any league or challenge data exists for them. */
  leaguesEnabled: boolean;
  challengesEnabled: boolean;
  /** Off by default: whether the learner's display name/XP may be shown to others at all. */
  shareProgress: boolean;
}

export function defaultSocialPrivacy(): SocialPrivacy {
  return { leaguesEnabled: false, challengesEnabled: false, shareProgress: false };
}

export interface LeagueMember {
  learnerId: string;
  weeklyXp: number;
}

export interface League {
  id: string;
  /** Tier name only, no monetary meaning (no paid tiers). */
  tier: string;
  members: LeagueMember[];
}

export function createLeague(id: string, tier: string): League {
  return { id, tier, members: [] };
}

/** Add a learner to a league. Refuses unless that learner's privacy opts in to leagues. */
export function joinLeague(league: League, learnerId: string, privacy: SocialPrivacy): League {
  if (!privacy.leaguesEnabled) {
    throw new Error("learner has not opted in to leagues");
  }
  if (league.members.some((m) => m.learnerId === learnerId)) return league;
  return { ...league, members: [...league.members, { learnerId, weeklyXp: 0 }] };
}

export function recordLeagueXp(league: League, learnerId: string, xp: number): League {
  return {
    ...league,
    members: league.members.map((m) => (m.learnerId === learnerId ? { ...m, weeklyXp: m.weeklyXp + xp } : m)),
  };
}

/** Ranked view, highest weekly XP first. Purely derived; not stored. */
export function rankLeague(league: League): LeagueMember[] {
  return [...league.members].sort((a, b) => b.weeklyXp - a.weeklyXp);
}

export type ChallengeStatus = "pending" | "active" | "completed" | "declined";

export interface FriendChallenge {
  id: string;
  fromLearnerId: string;
  toLearnerId: string;
  targetXp: number;
  status: ChallengeStatus;
  progress: Record<string, number>;
}

/** Create a challenge. Refuses unless both learners have opted in to challenges. */
export function createChallenge(
  id: string,
  fromLearnerId: string,
  toLearnerId: string,
  targetXp: number,
  fromPrivacy: SocialPrivacy,
  toPrivacy: SocialPrivacy,
): FriendChallenge {
  if (!fromPrivacy.challengesEnabled || !toPrivacy.challengesEnabled) {
    throw new Error("both learners must opt in to friend challenges");
  }
  return {
    id,
    fromLearnerId,
    toLearnerId,
    targetXp,
    status: "pending",
    progress: { [fromLearnerId]: 0, [toLearnerId]: 0 },
  };
}

export function acceptChallenge(challenge: FriendChallenge): FriendChallenge {
  if (challenge.status !== "pending") return challenge;
  return { ...challenge, status: "active" };
}

export function declineChallenge(challenge: FriendChallenge): FriendChallenge {
  if (challenge.status !== "pending") return challenge;
  return { ...challenge, status: "declined" };
}

export function recordChallengeXp(challenge: FriendChallenge, learnerId: string, xp: number): FriendChallenge {
  if (challenge.status !== "active") return challenge;
  if (learnerId !== challenge.fromLearnerId && learnerId !== challenge.toLearnerId) return challenge;
  const progress = { ...challenge.progress, [learnerId]: (challenge.progress[learnerId] ?? 0) + xp };
  const status: ChallengeStatus = Object.values(progress).some((v) => v >= challenge.targetXp)
    ? "completed"
    : "active";
  return { ...challenge, progress, status };
}
