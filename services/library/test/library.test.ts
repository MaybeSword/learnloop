import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtemp, rm } from "node:fs/promises";
import { expect, it } from "vitest";
import fixture from "../../../packages/schema/fixtures/course.valid.json";
import {
  AccuracyReportSchema,
  CourseLibrary,
  RatingSchema,
  exportCourse,
  importCourse,
  remixCourse,
  writePublicIndex,
} from "../src/index.js";

const course = importCourse(JSON.stringify(fixture));

it("rejects invalid courses and dangling references", () => {
  expect(() => importCourse('{"units":[]}')).toThrow();
  const invalid = structuredClone(course);
  invalid.units[0]!.lessons[0]!.conceptIds = ["missing"];
  expect(() => importCourse(JSON.stringify(invalid))).toThrow(/unknown concept/);
  expect(() => exportCourse(invalid)).toThrow();
});

it("rejects unlicensed remixes including on import", () => {
  expect(() => remixCourse(course, "copy", "Copy")).toThrow(/license/);
  for (const license of [undefined, "proprietary"]) {
    expect(() => importCourse(JSON.stringify({ ...course, remixOf: "parent", license }))).toThrow();
  }
});

it.each(["MIT", "CC-BY-SA", "CC0"] as const)("round trips a %s remix independently", (license) => {
  const copy = remixCourse({ ...course, license }, "copy", "Copy");
  expect(importCourse(exportCourse(copy))).toEqual({
    ...course,
    id: "copy",
    title: "Copy",
    remixOf: course.id,
    license,
  });
  copy.units.length = 0;
  expect(course.units.length).toBeGreaterThan(0);
});

it("protects stored courses from mutation and replacement", () => {
  const library = new CourseLibrary();
  library.add(course);
  library.get(course.id)!.units.length = 0;
  expect(library.list()).toEqual([course]);
  expect(() => library.add(course)).toThrow(/Duplicate/);
  expect(library.remove(course.id)).toBe(true);
});

it("writes sorted public metadata only", async () => {
  const dir = await mkdtemp(join(tmpdir(), "library-"));
  try {
    const path = join(dir, "index.json");
    await expect(writePublicIndex(path, [course])).rejects.toThrow();
    await writePublicIndex(
      path,
      ["b", "a"].map((id) => ({ ...course, id, license: "MIT" })),
    );
    const entries = JSON.parse(await readFile(path, "utf8"));
    expect(entries).toEqual(
      ["a", "b"].map((id) => ({
        id,
        title: course.title,
        description: course.description,
        license: "MIT",
        lessonCount: course.units.flatMap((u) => u.lessons).length,
      })),
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

it("validates feedback", () => {
  const courseId = course.id;
  expect(() => RatingSchema.parse({ courseId, reviewerId: "r", stars: 6 })).toThrow();
  expect(AccuracyReportSchema.parse({ courseId, issue: "Incorrect denominator" }).status).toBe(
    "open",
  );
});
