import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseCourseBundle, parseImportedList } from "../src/lib/importCourse";

const seed = path.resolve(__dirname, "../data/seed");
const course = JSON.parse(readFileSync(path.join(seed, "courses/fractions-basics.json"), "utf8"));
const lessonIds: string[] = course.units.flatMap((u: { lessons: { id: string }[] }) => u.lessons.map((l) => l.id));
const lessons = lessonIds.map((id) => JSON.parse(readFileSync(path.join(seed, "lessons", `${id.replace(/^lesson-/, "lesson-")}.json`), "utf8")));

const validBundle = { course, lessons };

describe("parseCourseBundle", () => {
  it("accepts a valid course bundle", () => {
    const result = parseCourseBundle(JSON.stringify(validBundle));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.course.id).toBe(course.id);
      expect(result.value.lessons.length).toBe(lessons.length);
    }
  });

  it("rejects an empty box with a plain message", () => {
    const result = parseCourseBundle("   ");
    expect(result).toMatchObject({ ok: false });
    if (!result.ok) expect(result.errors[0]).toMatch(/empty/);
  });

  it("explains invalid JSON in plain words", () => {
    const result = parseCourseBundle('{"course": ');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]).toMatch(/not valid JSON/);
  });

  it("asks for the two required keys", () => {
    const result = parseCourseBundle(JSON.stringify({ course }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]).toMatch(/"course" and "lessons"/);
  });

  it("rejects a test before the teaching sections", () => {
    const bad = JSON.parse(JSON.stringify(lessons[0]));
    const test = bad.sections.find((s: { type: string }) => s.type === "test");
    bad.sections = [test, ...bad.sections.filter((s: { type: string }) => s.type !== "test")];
    const result = parseCourseBundle(JSON.stringify({ course, lessons: [bad, ...lessons.slice(1)] }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(" ")).toMatch(/required order/);
  });

  it("reports a lesson the course lists but the bundle lacks", () => {
    const result = parseCourseBundle(JSON.stringify({ course, lessons: lessons.slice(1) }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(" ")).toMatch(/no lesson with that id/);
  });

  it("reports a lesson that uses an unknown concept", () => {
    const bad = { ...lessons[0], conceptId: "concept-does-not-exist" };
    const result = parseCourseBundle(JSON.stringify({ course, lessons: [bad, ...lessons.slice(1)] }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(" ")).toMatch(/concept-does-not-exist/);
  });
});

describe("chatbot wrapping", () => {
  const json = JSON.stringify(validBundle, null, 2);

  it("accepts the answer inside a json code fence", () => {
    const result = parseCourseBundle("Here is your course:\n```json\n" + json + "\n```\nEnjoy!");
    expect(result.ok).toBe(true);
  });

  it("accepts the answer with plain sentences around it", () => {
    const result = parseCourseBundle("Sure! " + json + " Let me know if you want changes.");
    expect(result.ok).toBe(true);
  });

  it("still rejects text that has no JSON in it", () => {
    const result = parseCourseBundle("Sorry, I cannot make a course right now.");
    expect(result.ok).toBe(false);
  });
});

describe("parseImportedList", () => {
  it("drops stored entries that no longer validate", () => {
    const good = { course, lessons, importedAt: "2026-01-01T00:00:00.000Z" };
    const raw = JSON.stringify([good, { course: { id: "x" }, lessons: [] }]);
    expect(parseImportedList(raw).map((c) => c.course.id)).toEqual([course.id]);
  });

  it("returns an empty list for garbage", () => {
    expect(parseImportedList("not json")).toEqual([]);
    expect(parseImportedList(null)).toEqual([]);
  });
});
