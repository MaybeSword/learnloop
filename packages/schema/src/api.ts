import { z } from "zod";
import { CourseSchema, CourseSourceSchema } from "./course.js";
import { LessonSchema } from "./lesson.js";
import { LearnerEventSchema } from "./events.js";

/** POST /courses: create a course from a topic, seeded or AI-generated. */
export const CreateCourseRequestSchema = z.object({
  learnerId: z.string().min(1),
  topic: z.string().min(1),
  preferredSource: CourseSourceSchema.optional(),
});
export type CreateCourseRequest = z.infer<typeof CreateCourseRequestSchema>;

export const CreateCourseResponseSchema = z.object({
  course: CourseSchema,
});
export type CreateCourseResponse = z.infer<typeof CreateCourseResponseSchema>;

/** POST /lessons/next: generate or select the next lesson for a learner. */
export const GenerateNextLessonRequestSchema = z.object({
  learnerId: z.string().min(1),
  courseId: z.string().min(1),
  unitId: z.string().min(1),
});
export type GenerateNextLessonRequest = z.infer<typeof GenerateNextLessonRequestSchema>;

export const GenerateNextLessonResponseSchema = z.object({
  lesson: LessonSchema,
});
export type GenerateNextLessonResponse = z.infer<typeof GenerateNextLessonResponseSchema>;

/** POST /responses: submit a learner's answer to an exercise. */
export const SubmitResponseRequestSchema = z.object({
  learnerId: z.string().min(1),
  lessonId: z.string().min(1),
  exerciseId: z.string().min(1),
  answer: z.unknown(),
  responseMs: z.number().int().nonnegative(),
});
export type SubmitResponseRequest = z.infer<typeof SubmitResponseRequestSchema>;

export const SubmitResponseResponseSchema = z.object({
  correct: z.boolean(),
  explanation: z.string().optional(),
  event: LearnerEventSchema,
});
export type SubmitResponseResponse = z.infer<typeof SubmitResponseResponseSchema>;

/** GET /reviews/today: today's spaced-repetition queue for a learner. */
export const TodaysReviewsRequestSchema = z.object({
  learnerId: z.string().min(1),
});
export type TodaysReviewsRequest = z.infer<typeof TodaysReviewsRequestSchema>;

export const TodaysReviewsResponseSchema = z.object({
  conceptIds: z.array(z.string().min(1)),
});
export type TodaysReviewsResponse = z.infer<typeof TodaysReviewsResponseSchema>;

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
  }),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;
