import { describe, expect, it } from "vitest";
import { createStreakState, grantStreakFreeze, recordActivity } from "../src/streak.js";

describe("recordActivity", () => {
  it("starts a streak on the first activity", () => {
    const { state, outcome } = recordActivity(createStreakState("l1"), "2026-01-01");
    expect(outcome).toBe("started");
    expect(state.currentLength).toBe(1);
  });

  it("extends the streak on a consecutive day", () => {
    let r = recordActivity(createStreakState("l1"), "2026-01-01");
    r = recordActivity(r.state, "2026-01-02");
    expect(r.outcome).toBe("extended");
    expect(r.state.currentLength).toBe(2);
    expect(r.state.longestLength).toBe(2);
  });

  it("does not double-count the same day", () => {
    let r = recordActivity(createStreakState("l1"), "2026-01-01");
    r = recordActivity(r.state, "2026-01-01");
    expect(r.outcome).toBe("same_day");
    expect(r.state.currentLength).toBe(1);
  });

  it("breaks the streak after a 2+ day gap with no freeze available", () => {
    let r = recordActivity(createStreakState("l1"), "2026-01-01");
    r = { state: { ...r.state, freezesAvailable: 0 }, outcome: r.outcome };
    r = recordActivity(r.state, "2026-01-05");
    expect(r.outcome).toBe("broken");
    expect(r.state.currentLength).toBe(1);
  });

  it("uses a streak freeze to cover a single missed day", () => {
    let r = recordActivity(createStreakState("l1"), "2026-01-01");
    r = recordActivity(r.state, "2026-01-03"); // missed 2026-01-02
    expect(r.outcome).toBe("saved_by_freeze");
    expect(r.state.currentLength).toBe(2);
    expect(r.state.freezesAvailable).toBe(1);
    expect(r.state.freezesUsed).toBe(1);
  });

  it("breaks the streak when the gap exceeds freezes available", () => {
    let r = recordActivity(createStreakState("l1"), "2026-01-01");
    // 3-day gap needs 2 freezes; only 2 available by default, so it is just barely saved
    r = recordActivity(r.state, "2026-01-04");
    expect(r.outcome).toBe("saved_by_freeze");
    expect(r.state.freezesAvailable).toBe(0);

    // next time, even a 2-day gap (1 freeze needed) fails since none remain
    const broken = recordActivity(r.state, "2026-01-06");
    expect(broken.outcome).toBe("broken");
    expect(broken.state.currentLength).toBe(1);
  });

  it("never spends freezes it does not have, and never goes negative", () => {
    const state = createStreakState("l1");
    const withNoFreezes = { ...state, freezesAvailable: 0 };
    let r = recordActivity(withNoFreezes, "2026-01-01");
    r = recordActivity(r.state, "2026-01-03");
    expect(r.outcome).toBe("broken");
    expect(r.state.freezesAvailable).toBe(0);
  });

  it("grantStreakFreeze adds freezes without touching the streak length", () => {
    const state = grantStreakFreeze(createStreakState("l1"), 3);
    expect(state.freezesAvailable).toBe(5);
    expect(state.currentLength).toBe(0);
  });
});
