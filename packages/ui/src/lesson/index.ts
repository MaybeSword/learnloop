export * from "./types.js";
export * from "./tokens.js";
export * from "./renderers/mcq.js";
export * from "./renderers/trueFalse.js";
export * from "./renderers/cloze.js";
export * from "./renderers/matching.js";
export * from "./renderers/ordering.js";
export * from "./renderers/shortAnswer.js";
export * from "./renderers/flashcard.js";

import { mcqRenderer } from "./renderers/mcq.js";
import { trueFalseRenderer } from "./renderers/trueFalse.js";
import { clozeRenderer } from "./renderers/cloze.js";
import { matchingRenderer } from "./renderers/matching.js";
import { orderingRenderer } from "./renderers/ordering.js";
import { shortAnswerRenderer } from "./renderers/shortAnswer.js";
import { flashcardRenderer } from "./renderers/flashcard.js";

/** All lesson-engine renderers, keyed by exercise type, for a host to dispatch on. */
export const lessonRenderers = {
  mcq: mcqRenderer,
  true_false: trueFalseRenderer,
  cloze: clozeRenderer,
  matching: matchingRenderer,
  ordering: orderingRenderer,
  short_answer: shortAnswerRenderer,
  flashcard: flashcardRenderer,
} as const;
