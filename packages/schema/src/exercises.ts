import { z } from "zod";

/**
 * The 14 exercise types, as a discriminated union on `type`.
 * Every exercise carries an `id`, a `prompt`, and optional `hint`/`explanation`
 * text shown during feedback.
 */
const base = {
  id: z.string().min(1),
  prompt: z.string().min(1),
  hint: z.string().optional(),
  explanation: z.string().optional(),
};

export const McqExerciseSchema = z.object({
  ...base,
  type: z.literal("mcq"),
  options: z.array(z.object({ id: z.string().min(1), text: z.string().min(1) })).min(2),
  correctOptionId: z.string().min(1),
});

export const TrueFalseExerciseSchema = z.object({
  ...base,
  type: z.literal("true_false"),
  statement: z.string().min(1),
  correctAnswer: z.boolean(),
});

export const ClozeExerciseSchema = z.object({
  ...base,
  type: z.literal("cloze"),
  text: z.string().min(1),
  blanks: z.array(z.object({ id: z.string().min(1), answers: z.array(z.string().min(1)).min(1) })).min(1),
});

export const MatchingExerciseSchema = z.object({
  ...base,
  type: z.literal("matching"),
  pairs: z
    .array(z.object({ id: z.string().min(1), left: z.string().min(1), right: z.string().min(1) }))
    .min(2),
});

export const OrderingExerciseSchema = z.object({
  ...base,
  type: z.literal("ordering"),
  items: z.array(z.object({ id: z.string().min(1), text: z.string().min(1) })).min(2),
  correctOrder: z.array(z.string().min(1)).min(2),
});

export const ShortAnswerExerciseSchema = z.object({
  ...base,
  type: z.literal("short_answer"),
  acceptedAnswers: z.array(z.string().min(1)).min(1),
  caseSensitive: z.boolean().default(false),
});

export const FlashcardExerciseSchema = z.object({
  ...base,
  type: z.literal("flashcard"),
  front: z.string().min(1),
  back: z.string().min(1),
});

export const DiagramExerciseSchema = z.object({
  ...base,
  type: z.literal("diagram"),
  imageUrl: z.string().min(1),
  labels: z.array(z.object({ id: z.string().min(1), targetX: z.number(), targetY: z.number(), answer: z.string().min(1) })).min(1),
});

export const MathInputExerciseSchema = z.object({
  ...base,
  type: z.literal("math_input"),
  // A CAS-checkable expression, e.g. "2x + 1" compared symbolically, not by string equality.
  expectedExpression: z.string().min(1),
  tolerance: z.number().nonnegative().default(0),
});

export const CodeCompletionExerciseSchema = z.object({
  ...base,
  type: z.literal("code_completion"),
  language: z.string().min(1),
  starterCode: z.string(),
  tests: z.array(z.object({ id: z.string().min(1), code: z.string().min(1) })).min(1),
});

export const ScenarioExerciseSchema = z.object({
  ...base,
  type: z.literal("scenario"),
  situation: z.string().min(1),
  choices: z.array(z.object({ id: z.string().min(1), text: z.string().min(1), outcome: z.string().min(1) })).min(2),
  correctChoiceId: z.string().min(1),
});

export const CaseStudyExerciseSchema = z.object({
  ...base,
  type: z.literal("case_study"),
  context: z.string().min(1),
  questions: z
    .array(z.object({ id: z.string().min(1), question: z.string().min(1), acceptedAnswers: z.array(z.string().min(1)).min(1) }))
    .min(1),
});

export const NumericExerciseSchema = z.object({
  ...base,
  type: z.literal("numeric"),
  correctValue: z.number(),
  tolerance: z.number().nonnegative().default(0),
  unit: z.string().optional(),
});

export const FreeTextExerciseSchema = z.object({
  ...base,
  type: z.literal("free_text"),
  // Ungraded or model-graded reflection/response; no single correct answer.
  minLength: z.number().int().nonnegative().default(0),
});

export const ExerciseSchema = z.discriminatedUnion("type", [
  McqExerciseSchema,
  TrueFalseExerciseSchema,
  ClozeExerciseSchema,
  MatchingExerciseSchema,
  OrderingExerciseSchema,
  ShortAnswerExerciseSchema,
  FlashcardExerciseSchema,
  DiagramExerciseSchema,
  MathInputExerciseSchema,
  CodeCompletionExerciseSchema,
  ScenarioExerciseSchema,
  CaseStudyExerciseSchema,
  NumericExerciseSchema,
  FreeTextExerciseSchema,
]);

export type Exercise = z.infer<typeof ExerciseSchema>;
export type ExerciseType = Exercise["type"];

export const EXERCISE_TYPES = [
  "mcq",
  "true_false",
  "cloze",
  "matching",
  "ordering",
  "short_answer",
  "flashcard",
  "diagram",
  "math_input",
  "code_completion",
  "scenario",
  "case_study",
  "numeric",
  "free_text",
] as const satisfies readonly ExerciseType[];
