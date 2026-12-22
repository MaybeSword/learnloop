import { describe, expect, it } from "vitest";
import { getPersonality, PERSONALITIES, type PersonalityId } from "../../src/adaptive/personalities.js";

const fact = "Water boils at 100°C at sea level.";

it("defines exactly 9 personalities with unique ids", () => {
  expect(PERSONALITIES).toHaveLength(9);
  expect(new Set(PERSONALITIES.map((p) => p.id)).size).toBe(9);
});

describe.each(PERSONALITIES.map((p) => [p.id, p] as const))("%s", (_id, p) => {
  it("carries the fact unchanged through correct, incorrect and hint tone", () => {
    expect(p.correct(fact)).toContain(fact);
    expect(p.incorrect(fact)).toContain(fact);
    expect(p.hint(fact)).toContain(fact);
  });

  it("never mutates the fact string itself", () => {
    const original = fact;
    p.correct(fact);
    p.incorrect(fact);
    p.hint(fact);
    expect(fact).toBe(original);
  });
});

it("looks personalities up by id", () => {
  const id: PersonalityId = "calm_mentor";
  expect(getPersonality(id).id).toBe(id);
});

it("rejects an unknown personality id", () => {
  expect(() => getPersonality("nonexistent" as PersonalityId)).toThrow(/Unknown personality/);
});
