"use client";

import { useState } from "react";
import type { Exercise } from "@learnloop/schema";
import {
  gradeExercise,
  isUnsupportedInteractiveType,
  parseClozeSegments,
  type ExerciseAnswer,
  type GradeResult,
} from "@/lib/grading";
import { EXERCISE_TYPE_LABELS } from "@/lib/lessonMeta";

interface ExerciseCardProps {
  exercise: Exercise;
  autoShowHint: boolean;
  result?: GradeResult;
  onResult: (exerciseId: string, result: GradeResult) => void;
}

export function ExerciseCard({ exercise, autoShowHint, result, onResult }: ExerciseCardProps) {
  const [hintOpen, setHintOpen] = useState(autoShowHint);
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [boolValue, setBoolValue] = useState<boolean | null>(null);
  const [clozeValues, setClozeValues] = useState<Record<string, string>>({});
  const [matchMapping, setMatchMapping] = useState<Record<string, string>>({});
  const [orderIds, setOrderIds] = useState<string[]>(() =>
    exercise.type === "ordering" ? exercise.items.map((item) => item.id) : [],
  );
  const [textValue, setTextValue] = useState<string>("");
  const [flipped, setFlipped] = useState<boolean>(false);
  const [choiceId, setChoiceId] = useState<string>("");
  const [caseAnswers, setCaseAnswers] = useState<Record<string, string>>({});

  function submitAnswer(answer: ExerciseAnswer) {
    const nextResult = gradeExercise(exercise, answer);
    onResult(exercise.id, nextResult);
  }

  function moveOrderItem(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= orderIds.length) return;
    const next = [...orderIds];
    const currentItem = next[index];
    const targetItem = next[target];
    if (currentItem === undefined || targetItem === undefined) return;
    next[index] = targetItem;
    next[target] = currentItem;
    setOrderIds(next);
  }

  const isUnsupported = isUnsupportedInteractiveType(exercise.type);

  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
          {EXERCISE_TYPE_LABELS[exercise.type]}
        </span>
        {exercise.hint && (
          <button
            type="button"
            onClick={() => setHintOpen((open) => !open)}
            className="text-xs font-medium text-mineral underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral"
          >
            {hintOpen ? "Hide hint" : "Show hint"}
          </button>
        )}
      </div>

      <p className="mt-3 text-base font-medium leading-snug text-ink">{exercise.prompt}</p>

      {exercise.hint && hintOpen && (
        <div className="mt-3 rounded-lg border border-warn/30 bg-warn-soft px-3.5 py-2.5 text-sm text-warn">
          <span className="font-semibold">Hint: </span>
          {exercise.hint}
        </div>
      )}

      <div className="mt-4 space-y-3">
        {exercise.type === "mcq" && (
          <>
            <div className="space-y-2">
              {exercise.options.map((option) => {
                const selected = selectedOptionId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedOptionId(option.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      selected
                        ? "border-accent bg-accent-soft text-ink"
                        : "border-line bg-canvas/50 text-ink hover:border-ink/30"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] ${
                        selected
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-line bg-surface text-ink-muted"
                      }`}
                    >
                      {option.id.toUpperCase()}
                    </span>
                    <span>{option.text}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={!selectedOptionId}
              onClick={() => submitAnswer({ type: "mcq", optionId: selectedOptionId })}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Check answer
            </button>
          </>
        )}

        {exercise.type === "true_false" && (
          <>
            <p className="rounded-xl border border-line bg-surface-muted/60 px-4 py-3 font-serif text-base text-ink">
              &ldquo;{exercise.statement}&rdquo;
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[true, false].map((val) => {
                const selected = boolValue === val;
                return (
                  <button
                    key={String(val)}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setBoolValue(val);
                      submitAnswer({ type: "true_false", value: val });
                    }}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      selected
                        ? "border-accent bg-accent-soft text-ink"
                        : "border-line bg-canvas/50 text-ink hover:border-ink/30"
                    }`}
                  >
                    {val ? "True" : "False"}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {exercise.type === "cloze" && (
          <>
            <div className="rounded-xl border border-line bg-surface-muted/50 p-4 text-sm leading-loose text-ink">
              {parseClozeSegments(exercise.text).map((segment, index) => {
                if (segment.kind === "text") {
                  return <span key={`text-${index}`}>{segment.value}</span>;
                }
                return (
                  <input
                    key={`blank-${segment.value}-${index}`}
                    type="text"
                    aria-label={`Blank ${segment.value}`}
                    value={clozeValues[segment.value] ?? ""}
                    onChange={(event) =>
                      setClozeValues((prev) => ({
                        ...prev,
                        [segment.value]: event.target.value,
                      }))
                    }
                    placeholder={segment.value}
                    className="mx-1 inline-block w-36 rounded-md border border-line bg-surface px-2 py-0.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                  />
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => submitAnswer({ type: "cloze", values: clozeValues })}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Check blanks
            </button>
          </>
        )}

        {exercise.type === "matching" && (
          <>
            <div className="space-y-2.5">
              {exercise.pairs.map((pair) => (
                <div
                  key={pair.id}
                  className="grid items-center gap-2 rounded-xl border border-line bg-canvas/50 p-3 sm:grid-cols-[1fr_1.4fr]"
                >
                  <span className="font-mono text-sm font-medium text-ink">{pair.left}</span>
                  <select
                    aria-label={`Match for ${pair.left}`}
                    value={matchMapping[pair.id] ?? ""}
                    onChange={(event) =>
                      setMatchMapping((prev) => ({
                        ...prev,
                        [pair.id]: event.target.value,
                      }))
                    }
                    className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                  >
                    <option value="">Choose match...</option>
                    {exercise.pairs.map((optionPair) => (
                      <option key={optionPair.id} value={optionPair.right}>
                        {optionPair.right}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => submitAnswer({ type: "matching", mapping: matchMapping })}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Check pairs
            </button>
          </>
        )}

        {exercise.type === "ordering" && (
          <>
            <ol className="space-y-2">
              {orderIds.map((id, index) => {
                const item = exercise.items.find((entry) => entry.id === id);
                if (!item) return null;
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/50 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-ink-muted">{index + 1}.</span>
                      <span className="text-sm text-ink">{item.text}</span>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        aria-label={`Move "${item.text}" up`}
                        disabled={index === 0}
                        onClick={() => moveOrderItem(index, -1)}
                        className="rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-ink disabled:opacity-35"
                      >
                        Up
                      </button>
                      <button
                        type="button"
                        aria-label={`Move "${item.text}" down`}
                        disabled={index === orderIds.length - 1}
                        onClick={() => moveOrderItem(index, 1)}
                        className="rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-ink disabled:opacity-35"
                      >
                        Down
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
            <button
              type="button"
              onClick={() => submitAnswer({ type: "ordering", order: orderIds })}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Check order
            </button>
          </>
        )}

        {exercise.type === "short_answer" && (
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              submitAnswer({ type: "short_answer", text: textValue });
            }}
          >
            <input
              type="text"
              aria-label="Short answer"
              value={textValue}
              onChange={(event) => setTextValue(event.target.value)}
              placeholder="Type your answer..."
              className="flex-1 rounded-lg border border-line bg-canvas/50 px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Check answer
            </button>
          </form>
        )}

        {exercise.type === "numeric" && (
          <form
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
            onSubmit={(event) => {
              event.preventDefault();
              submitAnswer({ type: "numeric", value: textValue });
            }}
          >
            <div className="flex flex-1 items-center gap-2">
              <input
                type="number"
                step="any"
                aria-label="Numeric answer"
                value={textValue}
                onChange={(event) => setTextValue(event.target.value)}
                placeholder="Enter number..."
                className="w-full rounded-lg border border-line bg-canvas/50 px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
              {exercise.unit && (
                <span className="font-mono text-sm text-ink-muted">{exercise.unit}</span>
              )}
            </div>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Check value
            </button>
          </form>
        )}

        {exercise.type === "flashcard" && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setFlipped((open) => !open)}
              className="w-full rounded-xl border border-line bg-surface-muted/60 p-6 text-left transition-colors hover:border-mineral/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral"
            >
              <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                {flipped ? "Back · Click to flip back" : "Front · Click to reveal"}
              </span>
              <span className="mt-2 block font-serif text-lg leading-relaxed text-ink">
                {flipped ? exercise.back : exercise.front}
              </span>
            </button>
            {flipped && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => submitAnswer({ type: "flashcard", recalled: true })}
                  className="rounded-lg bg-ok px-4 py-2 text-sm font-medium text-canvas hover:opacity-90"
                >
                  I recalled this
                </button>
                <button
                  type="button"
                  onClick={() => submitAnswer({ type: "flashcard", recalled: false })}
                  className="rounded-lg border border-line bg-surface-muted px-4 py-2 text-sm font-medium text-ink hover:border-ink/30"
                >
                  Need another pass
                </button>
              </div>
            )}
          </div>
        )}

        {exercise.type === "scenario" && (
          <>
            <p className="rounded-xl border border-line bg-surface-muted/60 px-4 py-3 text-sm leading-relaxed text-ink">
              {exercise.situation}
            </p>
            <div className="space-y-2">
              {exercise.choices.map((choice) => {
                const selected = choiceId === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setChoiceId(choice.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      selected
                        ? "border-accent bg-accent-soft text-ink"
                        : "border-line bg-canvas/50 text-ink hover:border-ink/30"
                    }`}
                  >
                    {choice.text}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={!choiceId}
              onClick={() => submitAnswer({ type: "scenario", choiceId })}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Check decision
            </button>
          </>
        )}

        {exercise.type === "case_study" && (
          <>
            <p className="rounded-xl border border-line bg-surface-muted/60 px-4 py-3 text-sm leading-relaxed text-ink">
              {exercise.context}
            </p>
            <div className="space-y-3">
              {exercise.questions.map((question) => (
                <label key={question.id} className="block space-y-1.5">
                  <span className="block text-sm font-medium text-ink">{question.question}</span>
                  <input
                    type="text"
                    value={caseAnswers[question.id] ?? ""}
                    onChange={(event) =>
                      setCaseAnswers((prev) => ({
                        ...prev,
                        [question.id]: event.target.value,
                      }))
                    }
                    placeholder="Type key term..."
                    className="w-full rounded-lg border border-line bg-canvas/50 px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => submitAnswer({ type: "case_study", answers: caseAnswers })}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Check answers
            </button>
          </>
        )}

        {exercise.type === "free_text" && (
          <div className="space-y-2.5">
            <textarea
              rows={3}
              aria-label="Reflection note"
              value={textValue}
              onChange={(event) => setTextValue(event.target.value)}
              placeholder="Write a brief reflection (not graded or sent anywhere)..."
              className="w-full rounded-lg border border-line bg-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-mineral focus:outline-none focus:ring-2 focus:ring-mineral/30"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-ink-muted">
                {textValue.trim().length} characters
                {exercise.minLength > 0 ? ` · suggested min ${exercise.minLength}` : ""} · ungraded
              </span>
              <button
                type="button"
                onClick={() => submitAnswer({ type: "free_text", text: textValue })}
                className="rounded-lg border border-mineral/40 bg-mineral-soft px-3.5 py-1.5 text-sm font-medium text-mineral hover:opacity-90"
              >
                Save note
              </button>
            </div>
          </div>
        )}

        {isUnsupported && (
          <div className="rounded-xl border border-dashed border-line bg-surface-muted/60 p-4 text-sm text-ink-muted">
            Interactive grading for{" "}
            <span className="font-mono text-ink">{EXERCISE_TYPE_LABELS[exercise.type]}</span> is not
            available in the static web companion yet. This item is shown as a preview and is never
            auto-credited.
          </div>
        )}
      </div>

      {result && (
        <div
          aria-live="polite"
          className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
            !result.graded
              ? "border-mineral/30 bg-mineral-soft text-mineral"
              : result.correct
                ? "border-ok/30 bg-ok-soft text-ok"
                : "border-err/30 bg-err-soft text-err"
          }`}
        >
          <p className="font-semibold">{result.message}</p>
          {result.explanation && (
            <p className="mt-1 text-ink opacity-90">{result.explanation}</p>
          )}
        </div>
      )}
    </div>
  );
}
