import { CourseSchema, LessonSchema, type Course, type Lesson } from "@learnloop/schema";

/**
 * A small offline course, validated against the shared schema at module load.
 * `SeededContentProvider` in @learnloop/content reads from node:fs, which
 * isn't available on-device, so the mobile app embeds the same shape here.
 * w2-api will later wire a real provider (ollama/template) behind this same
 * data; until then this keeps the onboarding -> roadmap -> lesson flow
 * working fully offline, as the Wave 2 gate requires.
 */
export const SEED_COURSE: Course = CourseSchema.parse({
  id: "course-fractions",
  title: "Understanding Fractions",
  description: "A short course on fractions for beginners.",
  source: "seeded",
  units: [
    {
      id: "unit-basics",
      title: "Fraction basics",
      concepts: [
        { id: "concept-numerator-denominator", title: "Numerator and denominator" },
        { id: "concept-equivalent-fractions", title: "Equivalent fractions" },
      ],
      lessons: [
        {
          id: "lesson-what-is-a-fraction",
          title: "What is a fraction?",
          conceptIds: ["concept-numerator-denominator"],
        },
        {
          id: "lesson-equivalent-fractions",
          title: "Equivalent fractions",
          conceptIds: ["concept-equivalent-fractions"],
        },
      ],
    },
  ],
});

const SEED_LESSONS: Record<string, Lesson> = {
  "lesson-what-is-a-fraction": LessonSchema.parse({
    id: "lesson-what-is-a-fraction",
    conceptId: "concept-numerator-denominator",
    title: "What is a fraction?",
    sections: [
      { id: "s-intro", type: "intro", content: "A fraction represents a part of a whole." },
      {
        id: "s-why",
        type: "why_it_matters",
        content: "Fractions let us describe portions precisely, from recipes to measurements.",
      },
      {
        id: "s-example",
        type: "example",
        content: "If a pizza is cut into 4 slices and you eat 1, you ate 1/4 of the pizza.",
      },
      {
        id: "s-guided",
        type: "guided_practice",
        exercises: [
          {
            id: "ex-guided-1",
            type: "mcq",
            prompt: "In 3/4, what is the denominator?",
            options: [
              { id: "a", text: "3" },
              { id: "b", text: "4" },
            ],
            correctOptionId: "b",
          },
        ],
      },
      {
        id: "s-test",
        type: "test",
        exercises: [
          {
            id: "ex-test-1",
            type: "true_false",
            prompt: "In 1/2, the numerator is 1.",
            statement: "The numerator of 1/2 is 1.",
            correctAnswer: true,
          },
        ],
      },
      {
        id: "s-feedback",
        type: "feedback",
        content: "Nice work identifying numerators and denominators.",
      },
      {
        id: "s-application",
        type: "application",
        content: "Try spotting fractions in a recipe you know.",
      },
    ],
  }),
  "lesson-equivalent-fractions": LessonSchema.parse({
    id: "lesson-equivalent-fractions",
    conceptId: "concept-equivalent-fractions",
    title: "Equivalent fractions",
    sections: [
      { id: "s-intro", type: "intro", content: "Different fractions can name the same amount." },
      {
        id: "s-why",
        type: "why_it_matters",
        content: "Recognizing equivalent fractions makes comparing and adding them much easier.",
      },
      { id: "s-example", type: "example", content: "1/2 is the same amount as 2/4 or 3/6." },
      {
        id: "s-guided",
        type: "guided_practice",
        exercises: [
          {
            id: "ex-guided-1",
            type: "mcq",
            prompt: "Which fraction is equivalent to 1/2?",
            options: [
              { id: "a", text: "2/4" },
              { id: "b", text: "1/4" },
            ],
            correctOptionId: "a",
          },
        ],
      },
      {
        id: "s-test",
        type: "test",
        exercises: [
          {
            id: "ex-test-1",
            type: "true_false",
            prompt: "2/3 and 4/6 are equivalent.",
            statement: "2/3 and 4/6 name the same amount.",
            correctAnswer: true,
          },
        ],
      },
      {
        id: "s-feedback",
        type: "feedback",
        content: "You're spotting equivalent fractions correctly.",
      },
      {
        id: "s-application",
        type: "application",
        content: "Find two equivalent fractions for 1/3.",
      },
    ],
  }),
};

export function loadSeedLesson(lessonId: string): Lesson {
  const lesson = SEED_LESSONS[lessonId];
  if (!lesson) throw new Error(`No seed lesson for "${lessonId}"`);
  return lesson;
}
