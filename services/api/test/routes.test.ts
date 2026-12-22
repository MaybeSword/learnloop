import { expect, it } from "vitest";
import { SeededContentProvider } from "@learnloop/content";
import { fileURLToPath } from "node:url";
import { createApi } from "../src/index.js";

const seed = new SeededContentProvider({
  seedRoot: fileURLToPath(
    new URL("../../../packages/content/test/fixtures/seed/", import.meta.url),
  ),
});
const learnerId = "student";
const base = "http://localhost";
const post = (path: string, data: object) =>
  new Request(base + path, { method: "POST", body: JSON.stringify({ learnerId, ...data }) });
const course = () => post("/courses", { topic: "fractions" });
const next = () =>
  post("/lessons/next", { courseId: "course-fractions-basics", unitId: "unit-fractions-intro" });
const answer = {
  lessonId: "lesson-what-is-a-fraction",
  exerciseId: "ex-test-1",
  responseMs: 42,
  answer: true,
};
it("creates a seeded course", async () => {
  const result = await createApi({ seed })(course());
  expect(result.status).toBe(201);
  expect(await result.json()).toMatchObject({
    course: { source: "seeded", id: "course-fractions-basics" },
  });
});
it("requires enrollment before generating the next lesson", async () => {
  const api = createApi({ seed });
  expect((await api(next())).status).toBe(404);
  await api(course());
  expect(await (await api(next())).json()).toMatchObject({ lesson: { id: answer.lessonId } });
});
it("scores answers and isolates learners", async () => {
  const api = createApi({ seed });
  await api(course());
  await api(next());
  expect((await api(post("/responses", { ...answer, learnerId: "other" }))).status).toBe(404);
  expect((await api(post("/responses", { ...answer, answer: null }))).status).toBe(400);
  expect(await (await api(post("/responses", answer))).json()).toMatchObject({
    correct: true,
    event: { type: "exercise_answered", responseMs: 42 },
  });
});
it("returns only due reviews and selects them again", async () => {
  let time = 0;
  const api = createApi({ seed, now: () => new Date(time) });
  const reviews = async () =>
    (await api(new Request(base + "/reviews/today?learnerId=student"))).json();
  await api(course());
  await api(next());
  expect(await (await api(post("/responses", { ...answer, answer: false }))).json()).toMatchObject({
    correct: false,
  });
  expect(await reviews()).toEqual({ conceptIds: [] });
  expect((await api(next())).status).toBe(204);
  time += 86400000;
  expect(await reviews()).toEqual({ conceptIds: ["concept-numerator-denominator"] });
  expect((await api(next())).status).toBe(200);
});
