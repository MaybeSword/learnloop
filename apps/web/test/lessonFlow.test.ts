import { describe, expect, it } from "vitest";
import type { Lesson } from "@learnloop/schema";
import {
  advanceLessonFlow,
  canAdvanceSection,
  createInitialFlowState,
  getMissingSubmissions,
} from "../src/lib/lessonFlow";

const sampleLesson: Lesson = {
  id: "lesson-flow-test",
  conceptId: "concept-test",
  title: "Flow Test",
  sections: [
    { id: "s-intro", type: "intro", content: "Intro text." },
    {
      id: "s-guided",
      type: "guided_practice",
      exercises: [
        {
          id: "g-1",
          type: "mcq",
          prompt: "Pick a",
          options: [
            { id: "a", text: "A" },
            { id: "b", text: "B" },
          ],
          correctOptionId: "a",
        },
        {
          id: "g-2",
          type: "math_input",
          prompt: "Preview only",
          expectedExpression: "2x",
          tolerance: 0,
        },
      ],
    },
    {
      id: "s-test",
      type: "test",
      exercises: [
        {
          id: "t-1",
          type: "true_false",
          prompt: "Check",
          statement: "1 + 1 = 2",
          correctAnswer: true,
        },
        {
          id: "t-2",
          type: "short_answer",
          prompt: "Word",
          acceptedAnswers: ["two"],
          caseSensitive: false,
        },
      ],
    },
    {
      id: "s-apply",
      type: "application",
      content: "Try it.",
      exercises: [
        {
          id: "a-1",
          type: "free_text",
          prompt: "Reflection",
          minLength: 3,
        },
      ],
    },
  ],
};

describe("lessonFlow submission gating", () => {
  it("allows advancing from reading sections with no exercises", () => {
    const start = createInitialFlowState();
    const res = advanceLessonFlow(sampleLesson, start);
    expect(res.advanced).toBe(true);
    expect(res.blockedBy).toEqual([]);
    expect(res.state.sectionIndex).toBe(1);
    expect(res.state.maxUnlockedIndex).toBe(1);
  });

  it("blocks advancing when an interactive exercise is unsubmitted and skips read-only previews", () => {
    const guidedState = {
      ...createInitialFlowState(),
      sectionIndex: 1,
      maxUnlockedIndex: 1,
    };

    const blocked = advanceLessonFlow(sampleLesson, guidedState);
    expect(blocked.advanced).toBe(false);
    expect(blocked.blockedBy.map((ex) => ex.id)).toEqual(["g-1"]);
    expect(blocked.state.sectionIndex).toBe(1);
    expect(canAdvanceSection(sampleLesson.sections[1], guidedState.results)).toBe(false);

    const submittedGuided = {
      ...guidedState,
      results: {
        "g-1": { graded: true, correct: false, message: "Not quite." },
      },
    };
    const passed = advanceLessonFlow(sampleLesson, submittedGuided);
    expect(passed.advanced).toBe(true);
    expect(passed.state.sectionIndex).toBe(2);
    expect(passed.state.maxUnlockedIndex).toBe(2);
  });

  it("requires every interactive exercise in test before advancing", () => {
    const partial = {
      ...createInitialFlowState(),
      sectionIndex: 2,
      maxUnlockedIndex: 2,
      results: {
        "t-1": { graded: true, correct: true, message: "Checks out." },
      },
    };
    expect(getMissingSubmissions(sampleLesson.sections[2], partial.results).map((e) => e.id)).toEqual(
      ["t-2"],
    );
    expect(advanceLessonFlow(sampleLesson, partial).advanced).toBe(false);

    const complete = {
      ...partial,
      results: {
        ...partial.results,
        "t-2": { graded: true, correct: true, message: "Exact recall." },
      },
    };
    const res = advanceLessonFlow(sampleLesson, complete);
    expect(res.advanced).toBe(true);
    expect(res.state.sectionIndex).toBe(3);
  });

  it("blocks finishing the final section until its interactive exercise is submitted", () => {
    const applyState = {
      ...createInitialFlowState(),
      sectionIndex: 3,
      maxUnlockedIndex: 3,
    };
    const blockedFinish = advanceLessonFlow(sampleLesson, applyState);
    expect(blockedFinish.advanced).toBe(false);
    expect(blockedFinish.state.completed).toBe(false);
    expect(blockedFinish.blockedBy.map((ex) => ex.id)).toEqual(["a-1"]);

    const submittedApply = {
      ...applyState,
      results: {
        "a-1": { graded: false, correct: false, message: "Reflection saved locally." },
      },
    };
    const finished = advanceLessonFlow(sampleLesson, submittedApply);
    expect(finished.advanced).toBe(true);
    expect(finished.state.completed).toBe(true);
  });
});
