import { z } from "zod";

/** Events the learner's actions emit; these drive FSRS, mastery, XP and streaks. */
const eventBase = {
  id: z.string().min(1),
  learnerId: z.string().min(1),
  occurredAt: z.string().datetime(),
};

export const ExerciseAnsweredEventSchema = z.object({
  ...eventBase,
  type: z.literal("exercise_answered"),
  exerciseId: z.string().min(1),
  lessonId: z.string().min(1),
  correct: z.boolean(),
  responseMs: z.number().int().nonnegative(),
});

export const LessonStartedEventSchema = z.object({
  ...eventBase,
  type: z.literal("lesson_started"),
  lessonId: z.string().min(1),
});

export const LessonCompletedEventSchema = z.object({
  ...eventBase,
  type: z.literal("lesson_completed"),
  lessonId: z.string().min(1),
  score: z.number().min(0).max(1),
});

export const ConceptReviewedEventSchema = z.object({
  ...eventBase,
  type: z.literal("concept_reviewed"),
  conceptId: z.string().min(1),
  grade: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
});

export const StreakExtendedEventSchema = z.object({
  ...eventBase,
  type: z.literal("streak_extended"),
  streakLength: z.number().int().nonnegative(),
});

export const LearnerEventSchema = z.discriminatedUnion("type", [
  ExerciseAnsweredEventSchema,
  LessonStartedEventSchema,
  LessonCompletedEventSchema,
  ConceptReviewedEventSchema,
  StreakExtendedEventSchema,
]);
export type LearnerEvent = z.infer<typeof LearnerEventSchema>;
