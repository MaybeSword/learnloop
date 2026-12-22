import type { Exercise, Lesson } from "@learnloop/schema";
import type { GenerateLessonRequest } from "@learnloop/content";
import type { GeneratedLesson, GeneratedMcq } from "./generated-lesson-schema.js";

function mcqToExercise(id: string, mcq: GeneratedMcq): Exercise {
  const options = mcq.options.map((text, i) => ({ id: `${id}-opt${i}`, text }));
  const correct = options[mcq.correctOptionIndex] ?? options[0];
  return {
    id,
    prompt: mcq.prompt,
    type: "mcq",
    options,
    correctOptionId: correct?.id ?? "opt0",
  };
}

/** Maps the model's simplified output onto the full, teach-before-test `Lesson` shape. */
export function toLesson(request: GenerateLessonRequest, generated: GeneratedLesson): Lesson {
  return {
    id: request.lessonId,
    conceptId: request.conceptId,
    title: request.lessonTitle,
    sections: [
      { id: `${request.lessonId}-s-intro`, type: "intro", content: generated.introContent },
      { id: `${request.lessonId}-s-why`, type: "why_it_matters", content: generated.whyItMattersContent },
      { id: `${request.lessonId}-s-example`, type: "example", content: generated.exampleContent },
      {
        id: `${request.lessonId}-s-guided`,
        type: "guided_practice",
        exercises: generated.guidedPracticeExercises.map((mcq, i) =>
          mcqToExercise(`${request.lessonId}-guided-${i + 1}`, mcq),
        ),
      },
      {
        id: `${request.lessonId}-s-test`,
        type: "test",
        exercises: generated.testExercises.map((mcq, i) => mcqToExercise(`${request.lessonId}-test-${i + 1}`, mcq)),
      },
      { id: `${request.lessonId}-s-feedback`, type: "feedback", content: generated.feedbackContent },
      { id: `${request.lessonId}-s-application`, type: "application", content: generated.applicationContent },
    ],
  };
}
