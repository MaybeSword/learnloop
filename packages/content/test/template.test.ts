import { describe, expect, it } from "vitest";
import { TemplateContentProvider } from "../src/providers/template.js";
import {
  buildClozeExercise,
  buildFlashcardExercises,
  buildMatchingExercise,
  buildOrderingExercise,
  splitIntoSentences,
} from "../src/providers/template-generators.js";

describe("template generators (no model)", () => {
  it("splits source text into usable sentences", () => {
    const sentences = splitIntoSentences(
      "Fractions represent part of a whole. The numerator is on top. Ok. The denominator is on the bottom.",
    );
    expect(sentences).toHaveLength(3);
  });

  it("builds a cloze exercise that blanks the key word", () => {
    const exercise = buildClozeExercise("c1", "The denominator tells you how many equal parts make a whole.");
    expect(exercise.type).toBe("cloze");
    expect(exercise.text).not.toContain("denominator");
    expect(exercise.blanks[0]?.answers).toContain("denominator");
  });

  it("builds flashcards from term/definition pairs", () => {
    const cards = buildFlashcardExercises("f", [
      { term: "Numerator", definition: "The top number in a fraction." },
      { term: "Denominator", definition: "The bottom number in a fraction." },
    ]);
    expect(cards).toHaveLength(2);
    expect(cards[0]).toMatchObject({ type: "flashcard", front: "Numerator" });
  });

  it("builds a matching exercise from pairs", () => {
    const matching = buildMatchingExercise("m1", [
      { term: "Numerator", definition: "Top number" },
      { term: "Denominator", definition: "Bottom number" },
    ]);
    expect(matching.pairs).toHaveLength(2);
  });

  it("builds an ordering exercise whose correctOrder matches item ids", () => {
    const ordering = buildOrderingExercise("o1", ["Find a common denominator", "Add the numerators", "Simplify"]);
    expect(ordering.correctOrder).toEqual(ordering.items.map((i) => i.id));
  });
});

describe("TemplateContentProvider", () => {
  const provider = new TemplateContentProvider();

  it("reports its source", () => {
    expect(provider.source).toBe("template");
  });

  it("builds a full, schema-valid lesson from source sentences alone", async () => {
    const lesson = await provider.generateLesson({
      lessonId: "lesson-fractions-template",
      conceptId: "concept-numerator-denominator",
      conceptTitle: "Numerator and denominator",
      lessonTitle: "Fractions from a passage",
      sourceText:
        "A fraction represents a part of a whole. The numerator is the number on top. " +
        "The denominator is the number on the bottom and tells how many equal parts make a whole.",
    });
    expect(lesson.sections.map((s) => s.type)).toEqual([
      "intro",
      "why_it_matters",
      "example",
      "guided_practice",
      "test",
      "feedback",
      "application",
    ]);
    const guided = lesson.sections.find((s) => s.type === "guided_practice");
    expect(guided && "exercises" in guided ? guided.exercises.length : 0).toBeGreaterThan(0);
  });

  it("adds flashcards and matching when term/definition pairs are supplied", async () => {
    const lesson = await provider.generateLesson({
      lessonId: "lesson-fractions-template-2",
      conceptId: "concept-numerator-denominator",
      conceptTitle: "Numerator and denominator",
      lessonTitle: "Fractions with terms",
      sourceText:
        "A fraction represents a part of a whole. The numerator is the number on top of a fraction.",
      termDefinitions: [
        { term: "Numerator", definition: "The top number in a fraction." },
        { term: "Denominator", definition: "The bottom number in a fraction." },
      ],
    });
    const guided = lesson.sections.find((s) => s.type === "guided_practice");
    const test = lesson.sections.find((s) => s.type === "test");
    const guidedTypes = guided && "exercises" in guided ? guided.exercises.map((e) => e.type) : [];
    const testTypes = test && "exercises" in test ? test.exercises.map((e) => e.type) : [];
    expect(guidedTypes).toContain("flashcard");
    expect(testTypes).toContain("matching");
  });

  it("rejects source text with fewer than 2 usable sentences", async () => {
    await expect(
      provider.generateLesson({
        lessonId: "lesson-too-short",
        conceptId: "c",
        conceptTitle: "c",
        lessonTitle: "c",
        sourceText: "Too short.",
      }),
    ).rejects.toThrow();
  });
});
