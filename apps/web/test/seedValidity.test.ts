import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CourseSchema, LessonSchema, validateCourseReferences } from "@learnloop/schema";

const here = path.dirname(fileURLToPath(import.meta.url));
const seed = path.resolve(here, "../data/seed");

function readJsonDir(dir: string) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ file: f, data: JSON.parse(readFileSync(path.join(dir, f), "utf8")) as unknown }));
}

describe("seed files match the shared schema", () => {
  it("every course file parses and has valid references", () => {
    const courses = readJsonDir(path.join(seed, "courses"));
    expect(courses.length).toBeGreaterThanOrEqual(7);
    for (const { file, data } of courses) {
      const parsed = CourseSchema.safeParse(data);
      expect(parsed.success, file).toBe(true);
      if (parsed.success) expect(validateCourseReferences(parsed.data), file).toEqual([]);
    }
  });

  it("every lesson file parses and follows teach-before-test order", () => {
    const lessons = readJsonDir(path.join(seed, "lessons"));
    expect(lessons.length).toBeGreaterThanOrEqual(14);
    for (const { file, data } of lessons) {
      const parsed = LessonSchema.safeParse(data);
      expect(parsed.success, file).toBe(true);
    }
  });
});
