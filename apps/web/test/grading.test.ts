import { describe, expect, it } from "vitest";
import type { Exercise } from "@learnloop/schema";
import { computeTestScore, gradeExercise, parseClozeSegments } from "../src/lib/grading";

describe("gradeExercise", () => {
  it("grades mcq exercises and includes explanation", () => {
    const ex: Exercise = {
      id: "mcq-1",
      type: "mcq",
      prompt: "Pick b",
      options: [
        { id: "a", text: "A" },
        { id: "b", text: "B" },
      ],
      correctOptionId: "b",
      explanation: "B is right.",
    };
    expect(gradeExercise(ex, { type: "mcq", optionId: "b" })).toEqual({
      graded: true,
      correct: true,
      message: "Solid match.",
      explanation: "B is right.",
    });
    expect(gradeExercise(ex, { type: "mcq", optionId: "a" }).correct).toBe(false);
  });

  it("grades true_false exercises", () => {
    const ex: Exercise = {
      id: "tf-1",
      type: "true_false",
      prompt: "Check statement",
      statement: "2 + 2 = 4",
      correctAnswer: true,
    };
    expect(gradeExercise(ex, { type: "true_false", value: true }).correct).toBe(true);
    expect(gradeExercise(ex, { type: "true_false", value: false }).correct).toBe(false);
  });

  it("grades cloze blanks case-insensitively and parses segments", () => {
    const ex: Exercise = {
      id: "cl-1",
      type: "cloze",
      prompt: "Complete",
      text: "Top is {{top}}, bottom is {{bottom}}.",
      blanks: [
        { id: "top", answers: ["numerator"] },
        { id: "bottom", answers: ["denominator"] },
      ],
    };
    expect(parseClozeSegments(ex.text)).toEqual([
      { kind: "text", value: "Top is " },
      { kind: "blank", value: "top" },
      { kind: "text", value: ", bottom is " },
      { kind: "blank", value: "bottom" },
      { kind: "text", value: "." },
    ]);
    expect(
      gradeExercise(ex, {
        type: "cloze",
        values: { top: " Numerator ", bottom: "denominator" },
      }).correct,
    ).toBe(true);
    expect(
      gradeExercise(ex, {
        type: "cloze",
        values: { top: "wrong", bottom: "denominator" },
      }).correct,
    ).toBe(false);
  });

  it("grades matching, ordering, short_answer, flashcard, numeric, scenario, and case_study", () => {
    const matching: Exercise = {
      id: "m-1",
      type: "matching",
      prompt: "Match",
      pairs: [
        { id: "p1", left: "1/2", right: "2/4" },
        { id: "p2", left: "1/3", right: "2/6" },
      ],
    };
    expect(
      gradeExercise(matching, { type: "matching", mapping: { p1: "2/4", p2: "2/6" } }).correct,
    ).toBe(true);
    expect(
      gradeExercise(matching, { type: "matching", mapping: { p1: "2/6", p2: "2/4" } }).correct,
    ).toBe(false);

    const ordering: Exercise = {
      id: "o-1",
      type: "ordering",
      prompt: "Order",
      items: [
        { id: "a", text: "First" },
        { id: "b", text: "Second" },
      ],
      correctOrder: ["a", "b"],
    };
    expect(gradeExercise(ordering, { type: "ordering", order: ["a", "b"] }).correct).toBe(true);
    expect(gradeExercise(ordering, { type: "ordering", order: ["b", "a"] }).correct).toBe(false);

    const shortAns: Exercise = {
      id: "sa-1",
      type: "short_answer",
      prompt: "Name it",
      acceptedAnswers: ["spaced repetition"],
      caseSensitive: false,
    };
    expect(
      gradeExercise(shortAns, { type: "short_answer", text: "  Spaced   Repetition " }).correct,
    ).toBe(true);

    const card: Exercise = {
      id: "fc-1",
      type: "flashcard",
      prompt: "Flip",
      front: "Q",
      back: "A",
    };
    expect(gradeExercise(card, { type: "flashcard", recalled: true }).correct).toBe(true);
    expect(gradeExercise(card, { type: "flashcard", recalled: false }).correct).toBe(false);

    const numeric: Exercise = {
      id: "num-1",
      type: "numeric",
      prompt: "Calc",
      correctValue: 244,
      tolerance: 0.5,
      unit: "px",
    };
    expect(gradeExercise(numeric, { type: "numeric", value: "244.4" }).correct).toBe(true);
    expect(gradeExercise(numeric, { type: "numeric", value: "245" }).correct).toBe(false);
    expect(gradeExercise(numeric, { type: "numeric", value: "abc" }).correct).toBe(false);

    const scenario: Exercise = {
      id: "sc-1",
      type: "scenario",
      prompt: "Choose",
      situation: "Exam soon",
      choices: [
        { id: "c1", text: "Cram", outcome: "Fades fast." },
        { id: "c2", text: "Space it", outcome: "Sticks better." },
      ],
      correctChoiceId: "c2",
    };
    const scenarioResult = gradeExercise(scenario, { type: "scenario", choiceId: "c2" });
    expect(scenarioResult.correct).toBe(true);
    expect(scenarioResult.message).toContain("Sticks better.");

    const caseStudy: Exercise = {
      id: "cs-1",
      type: "case_study",
      prompt: "Analyze",
      context: "Maya rereads notes.",
      questions: [
        { id: "q1", question: "Habit?", acceptedAnswers: ["rereading"] },
        { id: "q2", question: "Better?", acceptedAnswers: ["active recall"] },
      ],
    };
    expect(
      gradeExercise(caseStudy, {
        type: "case_study",
        answers: { q1: "Rereading", q2: "Active recall" },
      }).correct,
    ).toBe(true);
  });

  it("never auto-credits ungraded or unsupported exercise types", () => {
    const freeText: Exercise = {
      id: "ft-1",
      type: "free_text",
      prompt: "Reflect",
      minLength: 5,
    };
    const codeEx: Exercise = {
      id: "code-1",
      type: "code_completion",
      language: "ts",
      prompt: "Complete function",
      starterCode: "function add(a: number, b: number) {}",
      tests: [{ id: "t1", code: "expect(add(1,2)).toBe(3)" }],
    };
    expect(gradeExercise(freeText, { type: "free_text", text: "Hello world" })).toMatchObject({
      graded: false,
      correct: false,
    });
    expect(gradeExercise(codeEx, { type: "free_text", text: "return a + b" })).toMatchObject({
      graded: false,
      correct: false,
    });
  });

  it("counts unanswered and unsupported test items against the score while excluding free_text", () => {
    const exercises: Exercise[] = [
      {
        id: "t1",
        type: "true_false",
        prompt: "p1",
        statement: "s1",
        correctAnswer: true,
      },
      {
        id: "t2",
        type: "math_input",
        prompt: "p2",
        expectedExpression: "2x+1",
        tolerance: 0,
      },
      {
        id: "t3",
        type: "free_text",
        prompt: "p3",
        minLength: 0,
      },
    ];
    const summary = computeTestScore(exercises, {
      t1: { graded: true, correct: true, message: "ok" },
      t2: { graded: false, correct: false, message: "preview" },
      t3: { graded: false, correct: false, message: "saved" },
    });
    expect(summary).toEqual({ correctCount: 1, totalCount: 2, score: 0.5 });
  });
});
