import type {
  ClozeExerciseSchema,
  FlashcardExerciseSchema,
  MatchingExerciseSchema,
  OrderingExerciseSchema,
} from "@learnloop/schema";
import type { z } from "zod";

type ClozeExercise = z.infer<typeof ClozeExerciseSchema>;
type FlashcardExercise = z.infer<typeof FlashcardExerciseSchema>;
type MatchingExercise = z.infer<typeof MatchingExerciseSchema>;
type OrderingExercise = z.infer<typeof OrderingExerciseSchema>;

/** Splits plain text into non-trivial sentences (no model involved). */
export function splitIntoSentences(sourceText: string): string[] {
  return sourceText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 15);
}

/** Picks the longest alphabetic word as the "key term" to blank out. */
function pickKeyWord(sentence: string): string | null {
  const words = sentence.match(/[A-Za-z][A-Za-z-]{3,}/g);
  if (!words || words.length === 0) return null;
  return [...words].sort((a, b) => b.length - a.length)[0] ?? null;
}

/** Builds a fill-in-the-blank exercise from one source sentence, no model needed. */
export function buildClozeExercise(id: string, sentence: string): ClozeExercise {
  const keyWord = pickKeyWord(sentence);
  if (!keyWord) {
    throw new Error(`Cannot build a cloze exercise from a sentence with no key word: "${sentence}"`);
  }
  const blankId = `${id}-b1`;
  const pattern = new RegExp(keyWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const text = sentence.replace(pattern, "____");
  return {
    id,
    prompt: "Fill in the blank.",
    type: "cloze",
    text,
    blanks: [{ id: blankId, answers: [keyWord] }],
  };
}

export function buildClozeExercisesFromSentences(idPrefix: string, sentences: string[]): ClozeExercise[] {
  const exercises: ClozeExercise[] = [];
  for (let i = 0; i < sentences.length; i++) {
    try {
      exercises.push(buildClozeExercise(`${idPrefix}-${i + 1}`, sentences[i] as string));
    } catch {
      // Skip sentences with no suitable key word; continue with the rest.
    }
  }
  return exercises;
}

/** One flashcard per term/definition pair, no model needed. */
export function buildFlashcardExercises(
  idPrefix: string,
  pairs: Array<{ term: string; definition: string }>,
): FlashcardExercise[] {
  return pairs.map((pair, i) => ({
    id: `${idPrefix}-${i + 1}`,
    prompt: "What does this term mean?",
    type: "flashcard",
    front: pair.term,
    back: pair.definition,
  }));
}

/** A single matching exercise pairing every term with its definition. */
export function buildMatchingExercise(
  id: string,
  pairs: Array<{ term: string; definition: string }>,
): MatchingExercise {
  if (pairs.length < 2) {
    throw new Error("A matching exercise needs at least 2 term/definition pairs.");
  }
  return {
    id,
    prompt: "Match each term with its definition.",
    type: "matching",
    pairs: pairs.map((pair, i) => ({ id: `${id}-p${i + 1}`, left: pair.term, right: pair.definition })),
  };
}

/** A single ordering exercise from an already-correct sequence of steps. */
export function buildOrderingExercise(id: string, orderedSteps: string[]): OrderingExercise {
  if (orderedSteps.length < 2) {
    throw new Error("An ordering exercise needs at least 2 steps.");
  }
  const items = orderedSteps.map((text, i) => ({ id: `${id}-i${i + 1}`, text }));
  return {
    id,
    prompt: "Put these steps in the correct order.",
    type: "ordering",
    items,
    correctOrder: items.map((item) => item.id),
  };
}
