#!/usr/bin/env tsx
/**
 * 50-claim accuracy eval (Wave 3 gate, docs/swarm-plan.md).
 *
 * Generates lessons grounded in short factual source texts, either with a
 * live Ollama (gemma3:4b) server when OLLAMA_HOST (or the Ollama default)
 * answers, or with a deterministic mocked model otherwise. Every MCQ claim
 * is answer-key-verified against its source with
 * `@learnloop/ai`'s accuracy module, and a fixed set of math claims
 * exercises the CAS checker. Results, including which mode ran, are written
 * to docs/eval.md.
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

const MCQ_CLAIM_TARGET = TOTAL_CLAIMS - 5; // leave room for the 5 fixed CAS claims

async function collectClaims(live: boolean): Promise<EvalClaim[]> {
  const claims: EvalClaim[] = [];
  const provider = live ? new OllamaContentProvider() : null;

  // Cycle through the topic list, re-requesting lessons (with a distinct
  // lessonId each pass) until there are enough MCQ claims to verify.
  for (let pass = 0; claims.length < MCQ_CLAIM_TARGET; pass++) {
    for (const topic of TOPICS) {
      if (claims.length >= MCQ_CLAIM_TARGET) break;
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
          if (claims.length >= MCQ_CLAIM_TARGET) break;
          const check = verifyExercise(exercise, topic.sourceText);
          claims.push(toEvalClaim(exercise.id, check));
        }
      }
    }
  }

  claims.push(...casClaims(TOTAL_CLAIMS - claims.length));
  return claims.slice(0, TOTAL_CLAIMS);
}

function renderReport(mode: "live" | "mocked", model: string, claims: EvalClaim[]): string {
  const valid = claims.filter((c) => c.valid).length;
  const sourced = claims.filter((c) => c.label === "sourced").length;
  const generated = claims.filter((c) => c.label === "generated").length;
  const uncertain = claims.filter((c) => c.uncertain).length;
  const accuracyPct = ((valid / claims.length) * 100).toFixed(1);
  const failures = claims.filter((c) => !c.valid);

  const lines: string[] = [
    "# Wave 3 accuracy eval",
    "",
    `Generated: ${new Date().toISOString()}`,
    "",
    `- Mode: **${mode}** (model: \`${model}\`)`,
    `- Claims checked: ${claims.length}`,
    `- Valid (answer key verified, or CAS-confirmed): ${valid} (${accuracyPct}%)`,
    `- Labeled sourced: ${sourced}, labeled generated: ${generated}`,
    `- Flagged uncertain for disclosure: ${uncertain}`,
    "",
    "## Method",
    "",
    "Claims 1-45 come from lessons generated for 8 grounded topics (short factual " +
      "source texts); each MCQ's answer key is checked for term overlap with its " +
      "source via `verifyExercise` in `packages/ai/src/accuracy`. Claims 46-50 are " +
      "fixed math expressions checked symbolically with mathjs's CAS " +
      "(`checkMathInputExercise`), including deliberately non-equivalent pairs to " +
      "confirm the checker rejects them.",
    "",
    "## Failures",
    "",
  ];

  if (failures.length === 0) {
    lines.push("None.");
  } else {
    for (const f of failures) {
      lines.push(`- \`${f.id}\` (${f.kind}, ${f.label}): ${f.reason}`);
    }
  }

  lines.push("", "## All claims", "", "| id | kind | label | valid | uncertain | reason |", "|---|---|---|---|---|---|");
  for (const c of claims) {
    lines.push(`| ${c.id} | ${c.kind} | ${c.label} | ${c.valid} | ${c.uncertain} | ${c.reason.replace(/\|/g, "\\|")} |`);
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
  const report = renderReport(mode, model, claims);

  await mkdir(path.dirname(evalDocPath), { recursive: true });
  await writeFile(evalDocPath, report, "utf-8");

  const validCount = claims.filter((c) => c.valid).length;
  console.log(`[eval] wrote ${evalDocPath}: ${validCount}/${claims.length} valid (mode: ${mode})`);
}

main().catch((err) => {
  console.error("[eval] failed:", err);
  process.exitCode = 1;
});
