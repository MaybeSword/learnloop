import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SeededContentProvider } from "../src/providers/seeded.js";
import { LessonNotFoundError } from "../src/provider.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_SEED_ROOT = path.join(here, "fixtures", "seed");

describe("SeededContentProvider", () => {
  const provider = new SeededContentProvider({ seedRoot: FIXTURE_SEED_ROOT });

  it("reports its source", () => {
    expect(provider.source).toBe("seeded");
  });

  it("lists courses from its seed root", async () => {
    const slugs = await provider.listCourseSlugs();
    expect(slugs).toContain("fractions-basics");
  });

  it("loads and validates a seeded course", async () => {
    const course = await provider.loadCourse("fractions-basics");
    expect(course.source).toBe("seeded");
    expect(course.units[0]?.lessons[0]?.id).toBe("lesson-what-is-a-fraction");
  });

  it("loads a seeded lesson via generateLesson, with no model involved", async () => {
    const lesson = await provider.generateLesson({
      lessonId: "lesson-what-is-a-fraction",
      conceptId: "concept-numerator-denominator",
      conceptTitle: "Numerator and denominator",
      lessonTitle: "What is a fraction?",
    });
    expect(lesson.id).toBe("lesson-what-is-a-fraction");
    expect(lesson.sections.map((s) => s.type)).toEqual([
      "intro",
      "why_it_matters",
      "example",
      "guided_practice",
      "test",
      "feedback",
      "application",
    ]);
  });

  it("throws LessonNotFoundError for a missing lesson id", async () => {
    await expect(
      provider.generateLesson({
        lessonId: "does-not-exist",
        conceptId: "x",
        conceptTitle: "x",
        lessonTitle: "x",
      }),
    ).rejects.toBeInstanceOf(LessonNotFoundError);
  });
});
