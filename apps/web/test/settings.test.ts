import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  TEACHING_TONES,
  loadSettings,
  parseSettings,
  saveSettings,
  sanitizeSettings,
  type StorageLike,
} from "../src/lib/settings";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe("web settings", () => {
  it("falls back to defaults on null or corrupt JSON", () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("{not-json")).toEqual(DEFAULT_SETTINGS);
  });

  it("clamps daily goal and rejects invalid theme or tone values", () => {
    expect(
      sanitizeSettings({
        theme: "neon",
        teachingTone: "unknown_tone",
        dailyGoalLessons: 99,
        showHintsAutomatically: "yes",
        reducedMotion: true,
      }),
    ).toEqual({
      ...DEFAULT_SETTINGS,
      dailyGoalLessons: 5,
      reducedMotion: true,
    });
    expect(sanitizeSettings({ dailyGoalLessons: 0 }).dailyGoalLessons).toBe(1);
  });

  it("round-trips valid settings through storage", () => {
    const storage = createMemoryStorage();
    const saved = saveSettings(
      {
        theme: "dark",
        teachingTone: "socratic_guide",
        dailyGoalLessons: 3,
        showHintsAutomatically: true,
        reducedMotion: true,
      },
      storage,
    );
    expect(storage.getItem(SETTINGS_STORAGE_KEY)).toBeTruthy();
    expect(loadSettings(storage)).toEqual(saved);
  });

  it("exposes all 9 tone-only teaching styles without duplicates", () => {
    expect(TEACHING_TONES).toHaveLength(9);
    expect(new Set(TEACHING_TONES.map((tone) => tone.id)).size).toBe(9);
  });
});
