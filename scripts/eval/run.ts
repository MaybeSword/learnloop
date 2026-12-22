#!/usr/bin/env tsx
/**
 * 50-claim accuracy eval (Wave 3 gate, docs/swarm-plan.md).
 *
 * Generates lessons grounded in short factual source texts, either with a
 * live Ollama (gemma3:4b) server when OLLAMA_HOST (or the Ollama default)
 * answers, or with a deterministic mocked model otherwise. All 50 claims are
 * generated-content MCQ claims, each answer-key-verified against its source
 * with `@learnloop/ai`'s accuracy module. A small fixed set of CAS checks is
 * reported separately, not mixed into the 50. Results, including which mode
 * actually ran, are written to docs/eval.md.
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_OLLAMA_HOST,
  DEFAULT_OLLAMA_MODEL,
  OllamaContentProvider,
  generateLessonWithModel,
  verifyExercise,
  checkMathInputExercise,
  type AnswerKeyCheck,
} from "@learnloop/ai";
import type { GenerateLessonRequest } from "@learnloop/content";
import type { Exercise } from "@learnloop/schema";

const TOTAL_CLAIMS = 50;
const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const evalDocPath = path.join(repoRoot, "docs/eval.md");

interface Topic {
  conceptId: string;
  conceptTitle: string;
  lessonTitle: string;
  sourceText: string;
}

const TOPICS: Topic[] = [
  {
    conceptId: "photosynthesis",
    conceptTitle: "Photosynthesis",
    lessonTitle: "How plants make food",
    sourceText:
      "Photosynthesis converts carbon dioxide and water into glucose and oxygen using sunlight energy, mainly in chloroplasts.",
  },
  {
    conceptId: "water-cycle",
    conceptTitle: "The water cycle",
    lessonTitle: "Where rain comes from",
    sourceText:
      "The water cycle moves water through evaporation, condensation into clouds, precipitation as rain or snow, and collection in rivers and oceans.",
  },
  {
    conceptId: "french-revolution",
    conceptTitle: "The French Revolution",
    lessonTitle: "Why the French Revolution began",
    sourceText:
      "The French Revolution began in 1789, driven by food shortages, heavy taxation of the Third Estate, and resentment of the monarchy's absolute power.",
  },
  {
    conceptId: "cell-structure",
    conceptTitle: "Animal cell structure",
    lessonTitle: "Parts of an animal cell",
    sourceText:
      "An animal cell contains a nucleus that holds DNA, mitochondria that produce energy, and a cell membrane that controls what enters and leaves the cell.",
  },
  {
    conceptId: "supply-demand",
    conceptTitle: "Supply and demand",
    lessonTitle: "Why prices change",
    sourceText:
      "When demand for a good rises faster than its supply, prices tend to rise; when supply exceeds demand, prices tend to fall.",
  },
  {
    conceptId: "plate-tectonics",
    conceptTitle: "Plate tectonics",
    lessonTitle: "Why earthquakes happen",
    sourceText:
      "Earth's crust is broken into tectonic plates that move slowly over the mantle; earthquakes occur when plates grind or slip past each other at their boundaries.",
  },
  {
    conceptId: "newton-first-law",
    conceptTitle: "Newton's first law",
    lessonTitle: "Objects in motion",
    sourceText:
      "Newton's first law states that an object at rest stays at rest, and an object in motion stays in motion at constant velocity, unless acted on by a net external force.",
  },
  {
    conceptId: "dna-structure",
    conceptTitle: "DNA structure",
    lessonTitle: "The double helix",
    sourceText:
      "DNA is a double helix made of two strands of nucleotides, each containing adenine, thymine, guanine, or cytosine, with adenine always pairing with thymine and guanine with cytosine.",
  },
];

/** Deterministic mocked model: restates each source text as a grounded MCQ pair, no network call. */
function mockGeneratedLessonJson(topic: Topic): string {
  const firstClause = topic.sourceText.split(/[,.]/)[0]?.trim() ?? topic.sourceText;
  return JSON.stringify({
    introContent: topic.sourceText,
    whyItMattersContent: `Understanding ${topic.conceptTitle.toLowerCase()} explains everyday observations.`,
    exampleContent: firstClause,
    guidedPracticeExercises: [
      {
        prompt: `According to the source, what is true about ${topic.conceptTitle.toLowerCase()}?`,
        options: [firstClause, "None of this is mentioned in the source"],
        correctOptionIndex: 0,
      },
    ],
    testExercises: [
      {
        prompt: `Which statement about ${topic.conceptTitle.toLowerCase()} is accurate?`,
        options: [firstClause, "This contradicts the source text"],
        correctOptionIndex: 0,
      },
    ],
    feedbackContent: `You correctly identified the key facts about ${topic.conceptTitle.toLowerCase()}.`,
    applicationContent: `Look for an example of ${topic.conceptTitle.toLowerCase()} today.`,
  });
}

async function ollamaIsLive(host: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${host}/api/tags`, { signal: controller.signal });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

interface EvalClaim {
  id: string;
  kind: "mcq" | "math";
  label: AnswerKeyCheck["label"];
  valid: boolean;
  uncertain: boolean;
  reason: string;
}

function toEvalClaim(id: string, check: AnswerKeyCheck): EvalClaim {
  return { id, kind: "mcq", label: check.label, valid: check.valid, uncertain: check.uncertain, reason: check.reason };
}

/** Fixed CAS claims (some correct, some deliberately wrong) exercising the math-checking path directly. */
function casClaims(count: number): EvalClaim[] {
  const specs: Array<{ expected: string; candidate: string; wantValid: boolean }> = [
    { expected: "2 * (x + 1)", candidate: "2x + 2", wantValid: true },
    { expected: "2 * (x + 1)", candidate: "2x + 3", wantValid: false },
    { expected: "x^2 - 1", candidate: "(x - 1) * (x + 1)", wantValid: true },
    { expected: "3x + 6", candidate: "3 * (x + 2)", wantValid: true },
    { expected: "3x + 6", candidate: "3 * (x + 3)", wantValid: false },
  ];
  const claims: EvalClaim[] = [];
  for (let i = 0; i < count; i++) {
    const spec = specs[i % specs.length] as (typeof specs)[number];
    const exercise: Extract<Exercise, { type: "math_input" }> = {
      id: `cas-${i + 1}`,
      type: "math_input",
      prompt: `Simplify ${spec.expected}`,
      expectedExpression: spec.expected,
      tolerance: 0,
    };
    const result = checkMathInputExercise(exercise, spec.candidate);
    claims.push({
      id: exercise.id,
      kind: "math",
      label: "generated",
      valid: result.valid,
      uncertain: !result.valid,
      reason: result.reason,
    });
  }
  return claims;
}

async function collectClaims(live: boolean): Promise<EvalClaim[]> {
  const claims: EvalClaim[] = [];
  const provider = live ? new OllamaContentProvider() : null;

  // Cycle through the topic list, re-requesting lessons (with a distinct
  // lessonId each pass) until there are enough MCQ claims to verify.
  for (let pass = 0; claims.length < TOTAL_CLAIMS; pass++) {
    for (const topic of TOPICS) {
      if (claims.length >= TOTAL_CLAIMS) break;
      const request: GenerateLessonRequest = {
        lessonId: `eval-${topic.conceptId}-${pass}`,
        conceptId: topic.conceptId,
        conceptTitle: topic.conceptTitle,
        lessonTitle: topic.lessonTitle,
        sourceText: topic.sourceText,
      };

      const lesson = provider
        ? await provider.generateLesson(request)
        : await generateLessonWithModel(request, async () => mockGeneratedLessonJson(topic), 1);

      for (const section of lesson.sections) {
        if (section.type !== "guided_practice" && section.type !== "test") continue;
        for (const exercise of section.exercises) {
          if (claims.length >= TOTAL_CLAIMS) break;
          const check = verifyExercise(exercise, topic.sourceText);
          claims.push(toEvalClaim(exercise.id, check));
        }
      }
    }
  }

  return claims.slice(0, TOTAL_CLAIMS);
}

const CAS_CHECK_COUNT = 5;

function renderReport(
  mode: "live" | "mocked",
  model: string,
  claims: EvalClaim[],
  casResults: EvalClaim[],
): string {
  const valid = claims.filter((c) => c.valid).length;
  const sourced = claims.filter((c) => c.label === "sourced").length;
  const generated = claims.filter((c) => c.label === "generated").length;
  const uncertain = claims.filter((c) => c.uncertain).length;
  const accuracyPct = ((valid / claims.length) * 100).toFixed(1);
  const failures = claims.filter((c) => !c.valid);
  const casValid = casResults.filter((c) => c.valid).length;

  const lines: string[] = [
    "# Wave 3 accuracy eval",
    "",
    `Generated: ${new Date().toISOString()}`,
    "",
    mode === "live"
      ? `- Mode: **live** (model: \`${model}\`, a real Ollama server answered)`
      : `- Mode: **mocked** (no live Ollama server was reachable; a deterministic mocked model stood in -- this run is NOT a live-model result)`,
    `- Claims checked: ${claims.length} (all generated-content MCQ claims, answer-key-verified against their source)`,
    `- Valid: ${valid} (${accuracyPct}%)`,
    `- Labeled sourced: ${sourced}, labeled generated: ${generated}`,
    `- Flagged uncertain for disclosure: ${uncertain}`,
    "",
    "## Method",
    "",
    `All ${claims.length} claims come from lessons generated for ${TOPICS.length} grounded topics ` +
      "(short factual source texts), cycled as many times as needed; each MCQ's answer key is " +
      "checked for term overlap with its source via `verifyExercise` in `packages/ai/src/accuracy`. " +
      "These are the 50 claims the gate counts; CAS math checks are reported separately below and " +
      "are not included in the claim count or accuracy percentage above.",
    "",
    "## Failures",
    "",
  ];

  if (failures.length === 0) {
    lines.push("None.");
  } else {
    for (const f of failures) {
      lines.push(`- \`${f.id}\` (${f.label}): ${f.reason}`);
    }
  }

  lines.push(
    "",
    "## CAS math checks (separate from the 50 claims above)",
    "",
    `${casValid}/${casResults.length} valid. Fixed algebraic pairs, including deliberately ` +
      "non-equivalent ones, checked symbolically with mathjs via `checkMathInputExercise` " +
      "to confirm the CAS checker both confirms real equivalences and rejects false ones.",
    "",
    "| id | valid | reason |",
    "|---|---|---|",
  );
  for (const c of casResults) {
    lines.push(`| ${c.id} | ${c.valid} | ${c.reason.replace(/\|/g, "\\|")} |`);
  }

  lines.push("", "## All 50 claims", "", "| id | label | valid | uncertain | reason |", "|---|---|---|---|---|");
  for (const c of claims) {
    lines.push(`| ${c.id} | ${c.label} | ${c.valid} | ${c.uncertain} | ${c.reason.replace(/\|/g, "\\|")} |`);
  }
  lines.push("");

  return lines.join("\n");
}

async function main(): Promise<void> {
  const host = process.env.OLLAMA_HOST ?? DEFAULT_OLLAMA_HOST;
  const live = await ollamaIsLive(host);
  const mode = live ? "live" : "mocked";
  const model = live ? DEFAULT_OLLAMA_MODEL : "mocked-model";

  console.log(`[eval] running in ${mode} mode (host: ${host})`);
  const claims = await collectClaims(live);
  const casResults = casClaims(CAS_CHECK_COUNT);
  const report = renderReport(mode, model, claims, casResults);

  await mkdir(path.dirname(evalDocPath), { recursive: true });
  await writeFile(evalDocPath, report, "utf-8");

  const validCount = claims.filter((c) => c.valid).length;
  console.log(`[eval] wrote ${evalDocPath}: ${validCount}/${claims.length} MCQ claims valid (mode: ${mode})`);
}

main().catch((err) => {
  console.error("[eval] failed:", err);
  process.exitCode = 1;
});
