import { LessonSchema, type Exercise, type Lesson } from "@learnloop/schema";
import type { ContentProvider, GenerateLessonRequest } from "../provider.js";
import {
  buildClozeExercisesFromSentences,
  buildFlashcardExercises,
  buildMatchingExercise,
  buildOrderingExercise,
  splitIntoSentences,
} from "./template-generators.js";

/**
 * Builds a fully schema-valid lesson with no model at all: cloze exercises
 * from source sentences, flashcards from term/definition pairs, and matching
 * or ordering exercises when those inputs are supplied.
 */
export class TemplateContentProvider implements ContentProvider {
  readonly source = "template" as const;

  async generateLesson(request: GenerateLessonRequest): Promise<Lesson> {
    const sourceText = request.sourceText ?? "";
    const sentences = splitIntoSentences(sourceText);
    if (sentences.length < 2) {
      throw new Error(
        `Template provider needs at least 2 usable sentences in sourceText to build a lesson (got ${sentences.length}).`,
      );
    }
    const clozeExercises = buildClozeExercisesFromSentences(`${request.lessonId}-cloze`, sentences);
    if (clozeExercises.length < 2) {
      throw new Error("Template provider needs at least 2 sentences with a usable key word.");
    }

    const guidedExercises: Exercise[] = [clozeExercises[0] as Exercise];
    const testExercises: Exercise[] = [clozeExercises[1] as Exercise];

    if (request.termDefinitions && request.termDefinitions.length > 0) {
      guidedExercises.push(...buildFlashcardExercises(`${request.lessonId}-flashcard`, request.termDefinitions));
      if (request.termDefinitions.length >= 2) {
        testExercises.push(buildMatchingExercise(`${request.lessonId}-matching`, request.termDefinitions));
      }
    }

    if (request.orderedSteps && request.orderedSteps.length >= 2) {
      guidedExercises.push(buildOrderingExercise(`${request.lessonId}-ordering`, request.orderedSteps));
    }

    const lesson: Lesson = {
      id: request.lessonId,
      conceptId: request.conceptId,
      title: request.lessonTitle,
      sections: [
        { id: `${request.lessonId}-s-intro`, type: "intro", content: sentences[0] as string },
        {
          id: `${request.lessonId}-s-why`,
          type: "why_it_matters",
          content: `Understanding ${request.conceptTitle} builds on: ${sentences[0]}`,
        },
        {
          id: `${request.lessonId}-s-example`,
          type: "example",
          content: sentences[Math.min(1, sentences.length - 1)] as string,
        },
        { id: `${request.lessonId}-s-guided`, type: "guided_practice", exercises: guidedExercises },
        { id: `${request.lessonId}-s-test`, type: "test", exercises: testExercises },
        {
          id: `${request.lessonId}-s-feedback`,
          type: "feedback",
          content: `Review ${request.conceptTitle} if any answers were off.`,
        },
        {
          id: `${request.lessonId}-s-application`,
          type: "application",
          content: `Try to find a real example of ${request.conceptTitle} today.`,
        },
      ],
    };
    return LessonSchema.parse(lesson);
  }
}
