import { expect, it } from "vitest";
import { initialDifficulty, nextDifficulty } from "../../src/adaptive/difficulty.js";

it("starts at the middle level with no streak", () => {
  expect(initialDifficulty()).toEqual({ level: 3, streak: 0 });
});

it("raises the level after two correct answers in a row", () => {
  let state = initialDifficulty();
  state = nextDifficulty(state, true);
  expect(state).toEqual({ level: 3, streak: 1 });
  state = nextDifficulty(state, true);
  expect(state).toEqual({ level: 4, streak: 0 });
});

it("lowers the level immediately on a single incorrect answer", () => {
  let state = initialDifficulty();
  state = nextDifficulty(state, true);
  state = nextDifficulty(state, false);
  expect(state).toEqual({ level: 2, streak: 0 });
});

it("clamps to the top and bottom of the range", () => {
  let state = { level: 5 as const, streak: 0 };
  state = nextDifficulty(state, true);
  state = nextDifficulty(state, true);
  expect(state.level).toBe(5);

  let low = { level: 1 as const, streak: 0 };
  low = nextDifficulty(low, false);
  expect(low.level).toBe(1);
});

it("resets the streak on an incorrect answer even mid-streak", () => {
  let state = initialDifficulty();
  state = nextDifficulty(state, true);
  state = nextDifficulty(state, false);
  expect(state.streak).toBe(0);
});
