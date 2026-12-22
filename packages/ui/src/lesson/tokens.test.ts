import { describe, expect, it } from "vitest";
import { darkLessonTokens, getLessonTokens, lightLessonTokens } from "./tokens.js";

describe("lesson tokens", () => {
  it("resolves light and dark by name", () => {
    expect(getLessonTokens("light")).toBe(lightLessonTokens);
    expect(getLessonTokens("dark")).toBe(darkLessonTokens);
  });

  it("defines every color token for both themes", () => {
    const keys = Object.keys(lightLessonTokens);
    expect(Object.keys(darkLessonTokens).sort()).toEqual(keys.sort());
  });
});
