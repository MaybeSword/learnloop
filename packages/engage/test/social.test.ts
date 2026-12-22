import { describe, expect, it } from "vitest";
import {
  acceptChallenge,
  createChallenge,
  createLeague,
  defaultSocialPrivacy,
  joinLeague,
  rankLeague,
  recordChallengeXp,
  recordLeagueXp,
} from "../src/social.js";

describe("privacy defaults", () => {
  it("is fully private by default", () => {
    expect(defaultSocialPrivacy()).toEqual({
      leaguesEnabled: false,
      challengesEnabled: false,
      shareProgress: false,
    });
  });
});

describe("leagues", () => {
  it("refuses to add a learner who has not opted in", () => {
    const league = createLeague("lg1", "bronze");
    expect(() => joinLeague(league, "l1", defaultSocialPrivacy())).toThrow();
  });

  it("adds an opted-in learner and ranks by weekly XP", () => {
    const privacy = { ...defaultSocialPrivacy(), leaguesEnabled: true };
    let league = createLeague("lg1", "bronze");
    league = joinLeague(league, "l1", privacy);
    league = joinLeague(league, "l2", privacy);
    league = recordLeagueXp(league, "l1", 50);
    league = recordLeagueXp(league, "l2", 90);
    expect(rankLeague(league).map((m) => m.learnerId)).toEqual(["l2", "l1"]);
  });
});

describe("friend challenges", () => {
  it("refuses to create a challenge unless both sides opt in", () => {
    const optedIn = { ...defaultSocialPrivacy(), challengesEnabled: true };
    expect(() => createChallenge("c1", "l1", "l2", 100, optedIn, defaultSocialPrivacy())).toThrow();
  });

  it("completes once either side reaches the target XP", () => {
    const optedIn = { ...defaultSocialPrivacy(), challengesEnabled: true };
    let challenge = createChallenge("c1", "l1", "l2", 50, optedIn, optedIn);
    challenge = acceptChallenge(challenge);
    challenge = recordChallengeXp(challenge, "l1", 60);
    expect(challenge.status).toBe("completed");
  });

  it("does not record progress before the challenge is accepted", () => {
    const optedIn = { ...defaultSocialPrivacy(), challengesEnabled: true };
    const challenge = createChallenge("c1", "l1", "l2", 50, optedIn, optedIn);
    const unchanged = recordChallengeXp(challenge, "l1", 60);
    expect(unchanged).toBe(challenge);
  });

  it("ignores XP from a learner who is not a participant in the challenge", () => {
    const optedIn = { ...defaultSocialPrivacy(), challengesEnabled: true };
    let challenge = createChallenge("c1", "l1", "l2", 50, optedIn, optedIn);
    challenge = acceptChallenge(challenge);
    const unchanged = recordChallengeXp(challenge, "l3", 100);
    expect(unchanged).toBe(challenge);
    expect(unchanged.status).toBe("active");
    expect(unchanged.progress).not.toHaveProperty("l3");
  });
});
