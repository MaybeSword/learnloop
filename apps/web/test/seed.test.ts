import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LESSON_SECTION_ORDER, validateCourseReferences } from "@learnloop/schema";
import {
  createWebSeedProvider,
  getAllCourseSummaries,
  getAllLessonEntries,
  getLessonEntryById,
} from "../src/lib/seed";

const here = path.dirname(fileURLToPath(import.meta.url));
const WEB_SEED_ROOT = path.resolve(here, "../data/seed");

describe("apps/web seeded content via SeededContentProvider", () => {
  it("loads and validates every seeded course without reference errors", async () => {
    const provider = createWebSeedProvider(WEB_SEED_ROOT);
    expect(provider.source).toBe("seeded");

    const summaries = await getAllCourseSummaries(WEB_SEED_ROOT);
    expect(summaries.length).toBeGreaterThanOrEqual(3);

    for (const summary of summaries) {
      expect(summary.course.source).toBe("seeded");
      expect(validateCourseReferences(summary.course)).toEqual([]);
      expect(summary.lessonIds.length).toBeGreaterThan(0);
    }
  });

  it("loads every lesson in valid teach-before-test section order", async () => {
    const entries = await getAllLessonEntries(WEB_SEED_ROOT);
    expect(entries.length).toBeGreaterThanOrEqual(6);

    for (const entry of entries) {
      let lastIndex = -1;
      for (const section of entry.lesson.sections) {
        const index = LESSON_SECTION_ORDER.indexOf(section.type);
        expect(index).toBeGreaterThanOrEqual(lastIndex);
        lastIndex = index;
      }
      expect(entry.courseSource).toBe("seeded");
    }
  });

  it("wires previous and next lesson navigation within each course", async () => {
    const first = await getLessonEntryById("lesson-what-is-a-fraction", WEB_SEED_ROOT);
    const second = await getLessonEntryById("lesson-equivalent-fractions", WEB_SEED_ROOT);

    expect(first?.prevLessonId).toBeUndefined();
    expect(first?.nextLessonId).toBe("lesson-equivalent-fractions");
    expect(second?.prevLessonId).toBe("lesson-what-is-a-fraction");
    expect(second?.nextLessonId).toBeUndefined();
  });

  it("returns undefined for an unknown lesson id", async () => {
    const missing = await getLessonEntryById("does-not-exist", WEB_SEED_ROOT);
    expect(missing).toBeUndefined();
  });
});
