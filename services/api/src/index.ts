import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  SeededContentProvider,
  type ContentProvider,
  type GenerateLessonRequest,
} from "@learnloop/content";
import { nextItem, reviewConcept, type Progress } from "@learnloop/learner";
import type { LearnerEventRow } from "@learnloop/db";
import * as schema from "@learnloop/schema";
import { grade } from "./grade.js";

export async function generationJob(
  provider: ContentProvider,
  input: GenerateLessonRequest,
): Promise<schema.Lesson> {
  const lesson = schema.LessonSchema.parse(await provider.generateLesson(input));
  if (lesson.id !== input.lessonId || lesson.conceptId !== input.conceptId)
    throw Error("Unexpected lesson");
  return lesson;
}

export interface State {
  courses: Map<string, schema.Course>;
  lessons: Map<string, schema.Lesson>;
  history: Map<string, Progress>;
  events: LearnerEventRow[];
}
const error = (status: number, code: string, message: string) =>
  Response.json({ error: { code, message } }, { status });

export function createApi({
  seed,
  provider,
  now = () => new Date(),
  states = new Map<string, State>(),
}: {
  seed?: SeededContentProvider;
  provider?: ContentProvider;
  now?: () => Date;
  states?: Map<string, State>;
} = {}) {
  const catalog = seed ?? new SeededContentProvider();
  const fallback = new SeededContentProvider({
    seedRoot: fileURLToPath(
      new URL("../../../packages/content/test/fixtures/seed/", import.meta.url),
    ),
  });
  async function seeds() {
    return seed || (await catalog.listCourseSlugs()).length ? catalog : fallback;
  }
  return async function handle(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const bad = () => error(400, "invalid_request", "Check request fields");
    const missing = () => error(404, "not_found", "Resource unavailable");
    const body: unknown = req.method === "POST" ? await req.json().catch(() => null) : null;
    try {
      switch (req.method + " " + url.pathname) {
        case "POST /courses": {
          const parsed = schema.CreateCourseRequestSchema.safeParse(body);
          if (!parsed.success || !parsed.data.topic.trim()) return bad();
          const { learnerId, topic, preferredSource = "seeded" } = parsed.data;
          if (preferredSource !== "seeded" && provider?.source !== preferredSource)
            return error(422, "unsupported_source", "Provider unavailable");
          const source = await seeds();
          const query = topic.trim().toLowerCase();
          const courses = await Promise.all(
            (await source.listCourseSlugs())
              .sort()
              .map(async (slug) => ({ slug, course: await source.loadCourse(slug) })),
          );
          const found =
            courses.find(({ slug, course }) =>
              [slug, course.id, course.title.toLowerCase()].includes(query),
            ) ?? courses.find(({ course }) => course.title.toLowerCase().includes(query));
          if (!found) return missing();
          const course = { ...found.course, source: preferredSource };
          if (schema.validateCourseReferences(course).length) throw Error("Invalid course");
          const state: State = states.get(learnerId) ?? {
            courses: new Map(),
            lessons: new Map(),
            history: new Map(),
            events: [],
          };
          state.courses.set(course.id, course);
          states.set(learnerId, state);
          return Response.json({ course }, { status: 201 });
        }
        case "POST /lessons/next": {
          const parsed = schema.GenerateNextLessonRequestSchema.safeParse(body);
          if (!parsed.success) return bad();
          const { learnerId, courseId, unitId } = parsed.data;
          const state = states.get(learnerId);
          const course = state?.courses.get(courseId);
          const unit = course?.units.find((u) => u.id === unitId);
          if (!state || !course || !unit) return missing();
          const item = nextItem(unit.lessons, state.history, now());
          if (!item) return new Response(null, { status: 204 });
          const ref = unit.lessons.find((l) => l.conceptIds.includes(item.conceptId))!;
          const concept = unit.concepts.find((c) => c.id === item.conceptId)!;
          const source = course.source === "seeded" ? await seeds() : provider;
          if (source?.source !== course.source)
            return error(503, "provider_unavailable", "Provider unavailable");
          const lesson = await generationJob(source, {
            lessonId: ref.id,
            lessonTitle: ref.title,
            conceptId: concept.id,
            conceptTitle: concept.title,
            sourceText: concept.summary ?? concept.title,
          });
          state.lessons.set(lesson.id, lesson);
          return Response.json({ lesson });
        }
        case "POST /responses": {
          const parsed = schema.SubmitResponseRequestSchema.safeParse(body);
          if (!parsed.success || parsed.data.answer == null) return bad();
          const { learnerId, lessonId, exerciseId, answer, responseMs } = parsed.data;
          const state = states.get(learnerId);
          const lesson = state?.lessons.get(lessonId);
          const exercise = lesson?.sections
            .flatMap((s) => ("exercises" in s ? (s.exercises ?? []) : []))
            .find((e) => e.id === exerciseId);
          if (!state || !lesson || !exercise) return missing();
          const correct = grade(exercise, answer);
          if (correct === undefined)
            return error(422, "unsupported_exercise", "Code grading unavailable");
          const occurredAt = now().toISOString();
          const event = schema.ExerciseAnsweredEventSchema.parse({
            id: randomUUID(),
            learnerId,
            occurredAt,
            type: "exercise_answered",
            lessonId,
            exerciseId,
            responseMs,
            correct,
          });
          const conceptId = lesson.conceptId;
          const review = schema.ConceptReviewedEventSchema.parse({
            id: randomUUID(),
            learnerId,
            occurredAt,
            type: "concept_reviewed",
            conceptId,
            grade: correct ? 2 : 0,
          });
          state.history.set(conceptId, reviewConcept(review, state.history.get(conceptId)));
          for (const payload of [event, review])
            state.events.push({
              id: payload.id,
              learner_id: learnerId,
              occurred_at: occurredAt,
              type: payload.type,
              payload,
            });
          return Response.json({ correct, explanation: exercise.explanation, event });
        }
        case "GET /reviews/today": {
          const parsed = schema.TodaysReviewsRequestSchema.safeParse({
            learnerId: url.searchParams.get("learnerId"),
          });
          if (!parsed.success) return bad();
          const time = now();
          const cards = Array.from(states.get(parsed.data.learnerId)?.history.values() ?? []);
          return Response.json({
            conceptIds: cards
              .filter((p) => p.card.due <= time)
              .sort((a, b) => +a.card.due - +b.card.due)
              .map((p) => p.conceptId),
          });
        }
        default:
          return missing();
      }
    } catch {
      return error(500, "internal_error", "Could not process request");
    }
  };
}
export default createApi();
