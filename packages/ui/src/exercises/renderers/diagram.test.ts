import { describe, expect, it } from "vitest";
import { diagramRenderer } from "./diagram.js";

const singleLabelExercise = {
  id: "ex-diagram-1",
  type: "diagram" as const,
  prompt: "Label the diagram.",
  imageUrl: "https://example.org/cell.png",
  labels: [{ id: "l1", targetX: 0.5, targetY: 0.3, answer: "Nucleus" }],
  hint: "The control center of the cell.",
  explanation: "The nucleus stores genetic material.",
};

const multiLabelExercise = {
  id: "ex-diagram-2",
  type: "diagram" as const,
  prompt: "Label the cell parts.",
  imageUrl: "https://example.org/cell.png",
  labels: [
    { id: "l1", targetX: 0.5, targetY: 0.3, answer: "Nucleus" },
    { id: "l2", targetX: 0.2, targetY: 0.7, answer: "Cell membrane" },
  ],
};

describe("diagramRenderer", () => {
  it("has the diagram type", () => {
    expect(diagramRenderer.type).toBe("diagram");
  });

  it("accepts matching labels ignoring case and extra whitespace", () => {
    const feedback = diagramRenderer.grade(singleLabelExercise, { l1: "  nucleus " });
    expect(feedback.correct).toBe(true);
    expect(feedback.message).toMatch(/correct/i);
    expect(feedback.explanation).toBe(singleLabelExercise.explanation);
  });

  it("normalizes internal whitespace for multi-word labels", () => {
    const feedback = diagramRenderer.grade(multiLabelExercise, {
      l1: "nucleus",
      l2: "cell   membrane",
    });
    expect(feedback.correct).toBe(true);
    expect(feedback.explanation).toBeUndefined();
  });

  it("reports partial progress when only some labels are correct", () => {
    const feedback = diagramRenderer.grade(multiLabelExercise, {
      l1: "Nucleus",
      l2: "Cytoplasm",
    });
    expect(feedback.correct).toBe(false);
    expect(feedback.message).toContain("1 of 2");
  });

  it("rejects wrong or missing labels", () => {
    expect(diagramRenderer.grade(singleLabelExercise, { l1: "Ribosome" }).correct).toBe(false);
    expect(diagramRenderer.grade(singleLabelExercise, {}).correct).toBe(false);
  });

  it("returns the hint", () => {
    expect(diagramRenderer.getHint(singleLabelExercise)).toBe(singleLabelExercise.hint);
    expect(diagramRenderer.getHint(multiLabelExercise)).toBeUndefined();
  });
});
