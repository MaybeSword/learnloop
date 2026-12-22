import { describe, expect, it } from "vitest";
import { orderingRenderer } from "./ordering.js";

const exercise = {
  id: "ex1",
  prompt: "Order the steps.",
  type: "ordering" as const,
  items: [
    { id: "i1", text: "Mix flour and water" },
    { id: "i2", text: "Knead the dough" },
    { id: "i3", text: "Bake" },
  ],
  correctOrder: ["i1", "i2", "i3"],
  hint: "Think about a bread recipe.",
};

describe("orderingRenderer", () => {
  it("accepts the correct order", () => {
    expect(orderingRenderer.grade(exercise, ["i1", "i2", "i3"]).correct).toBe(true);
  });

  it("rejects a wrong order or wrong length", () => {
    expect(orderingRenderer.grade(exercise, ["i2", "i1", "i3"]).correct).toBe(false);
    expect(orderingRenderer.grade(exercise, ["i1", "i2"]).correct).toBe(false);
  });

  it("returns the hint", () => {
    expect(orderingRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
