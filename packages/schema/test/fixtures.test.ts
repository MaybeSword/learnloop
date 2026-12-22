import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  CourseSchema,
  LessonSchema,
  ExerciseSchema,
  LearnerEventSchema,
  EXERCISE_TYPES,
  validateCourseReferences,
} from "../src/index.js";

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "fixtures");

function readFixture(name: string): unknown {
  return JSON.parse(readFileSync(path.join(fixturesDir, name), "utf-8"));
}

describe("course fixture", () => {
  it("validates against CourseSchema", () => {
    const result = CourseSchema.safeParse(readFixture("course.valid.json"));
    expect(result.success).toBe(true);
  });

  it("has no dangling concept/lesson references", () => {
    const course = CourseSchema.parse(readFixture("course.valid.json"));
    expect(validateCourseReferences(course)).toEqual([]);
  });
});

describe("lesson fixtures", () => {
  it("validates a correctly ordered lesson", () => {
    const result = LessonSchema.safeParse(readFixture("lesson.valid.json"));
    expect(result.success).toBe(true);
  });

  it("rejects a lesson with a test section before teach sections", () => {
    const result = LessonSchema.safeParse(readFixture("lesson.invalid-test-before-teach.json"));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/comes after/);
    }
  });
});

describe("exercise fixtures", () => {
  const exercises = readFixture("exercises.valid.json") as unknown[];

  it("covers all 14 exercise types exactly once", () => {
    const types = exercises.map((e) => (e as { type: string }).type).sort();
    expect(types).toEqual([...EXERCISE_TYPES].sort());
  });

  it("validates every exercise fixture", () => {
    for (const exercise of exercises) {
      const result = ExerciseSchema.safeParse(exercise);
      expect(result.success, JSON.stringify(result.success ? null : result.error.issues)).toBe(true);
    }
  });
});

describe("learner event fixtures", () => {
  it("validates every event fixture", () => {
    const events = readFixture("events.valid.json") as unknown[];
    for (const event of events) {
      const result = LearnerEventSchema.safeParse(event);
      expect(result.success, JSON.stringify(result.success ? null : result.error.issues)).toBe(true);
    }
  });
});
