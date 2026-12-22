import { z } from "zod";
import { ExerciseSchema } from "./exercises.js";

/**
 * A lesson is built from sections in a fixed teaching order. No assessment
 * ("test") may appear before the teaching sections that precede it.
 */
export const LESSON_SECTION_ORDER = [
  "intro",
  "why_it_matters",
  "example",
  "guided_practice",
  "test",
  "feedback",
  "application",
] as const;

export const LessonSectionTypeSchema = z.enum(LESSON_SECTION_ORDER);
export type LessonSectionType = z.infer<typeof LessonSectionTypeSchema>;

const sectionBase = {
  id: z.string().min(1),
};

export const IntroSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("intro"),
  content: z.string().min(1),
});

export const WhyItMattersSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("why_it_matters"),
  content: z.string().min(1),
});

export const ExampleSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("example"),
  content: z.string().min(1),
});

export const GuidedPracticeSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("guided_practice"),
  exercises: z.array(ExerciseSchema).min(1),
});

export const TestSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("test"),
  exercises: z.array(ExerciseSchema).min(1),
});

export const FeedbackSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("feedback"),
  content: z.string().min(1),
});

export const ApplicationSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("application"),
  content: z.string().min(1),
  exercises: z.array(ExerciseSchema).optional(),
});

export const LessonSectionSchema = z.discriminatedUnion("type", [
  IntroSectionSchema,
  WhyItMattersSectionSchema,
  ExampleSectionSchema,
  GuidedPracticeSectionSchema,
  TestSectionSchema,
  FeedbackSectionSchema,
  ApplicationSectionSchema,
]);

export type LessonSection = z.infer<typeof LessonSectionSchema>;

/**
 * Enforces the lesson-flow invariant: sections must appear in non-decreasing
 * position within LESSON_SECTION_ORDER, so no section's teaching prerequisite
 * can be skipped (in particular, "test" can never precede the teach sections:
 * intro, why_it_matters, example, guided_practice).
 */
function assertTeachBeforeTest(sections: readonly LessonSection[], ctx: z.RefinementCtx): void {
  let lastIndex = -1;
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    if (!section) continue;
    const index = LESSON_SECTION_ORDER.indexOf(section.type);
    if (index < lastIndex) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          `Lesson section "${section.type}" at position ${i} comes after "${sections[i - 1]?.type}", ` +
          `violating the required order: ${LESSON_SECTION_ORDER.join(" -> ")}.`,
        path: ["sections", i],
      });
      return;
    }
    lastIndex = index;
  }
}

export const LessonSchema = z
  .object({
    id: z.string().min(1),
    conceptId: z.string().min(1),
    title: z.string().min(1),
    sections: z.array(LessonSectionSchema).min(1),
  })
  .superRefine((lesson, ctx) => assertTeachBeforeTest(lesson.sections, ctx));

export type Lesson = z.infer<typeof LessonSchema>;
