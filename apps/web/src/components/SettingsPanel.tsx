"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SETTINGS,
  TEACHING_TONES,
  applyThemePreference,
  loadSettings,
  saveSettings,
  type ThemePreference,
  type WebSettings,
} from "@/lib/settings";
import {
  EMPTY_PROGRESS,
  clearProgress,
  loadProgress,
  type WebProgress,
} from "@/lib/progress";

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; note: string }> = [
  { value: "system", label: "System", note: "Follow OS appearance" },
  { value: "light", label: "Limestone", note: "Warm light canvas" },
  { value: "dark", label: "Basalt", note: "Calm dark canvas" },
];

export function SettingsPanel() {
  const [settings, setSettings] = useState<WebSettings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<WebProgress>(EMPTY_PROGRESS);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
    setProgress(loadProgress());
  }, []);

  function updateSettings(next: WebSettings, note: string) {
    const saved = saveSettings(next);
    setSettings(saved);
    applyThemePreference(saved.theme);
    document.documentElement.classList.toggle("reduced-motion", saved.reducedMotion);
    setStatusMessage(note);
  }

  function handleResetProgress() {
    const cleared = clearProgress();
    setProgress(cleared);
    setConfirmingReset(false);
    setStatusMessage("Local lesson progress cleared from this browser.");
  }

  const completedCount = Object.keys(progress.completedLessons).length;

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-ok/30 bg-ok-soft px-4 py-2.5 text-sm text-ok"
        >
          {statusMessage}
        </div>
      )}

      {/* Appearance */}
      <section className="rounded-card border border-line bg-surface p-6 shadow-card">
        <h2 className="font-serif text-xl font-semibold text-ink">Appearance</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Choose the surface palette stored locally in this browser.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((option) => {
            const active = settings.theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateSettings(
                    { ...settings, theme: option.value },
                    `Theme set to ${option.label}.`,
                  )
                }
                className={`rounded-xl border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active
                    ? "border-accent bg-accent-soft text-ink"
                    : "border-line bg-surface-muted/50 text-ink hover:border-ink/30"
                }`}
              >
                <span className="block font-medium">{option.label}</span>
                <span className="mt-0.5 block text-xs text-ink-muted">{option.note}</span>
              </button>
            );
          })}
        </div>

        <label className="mt-5 flex items-start justify-between gap-4 border-t border-line pt-4">
          <span>
            <span className="block text-sm font-medium text-ink">Reduce motion</span>
            <span className="block text-xs text-ink-muted">
              Minimize transitions and animations throughout the companion.
            </span>
          </span>
          <input
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(event) =>
              updateSettings(
                { ...settings, reducedMotion: event.target.checked },
                event.target.checked ? "Reduced motion enabled." : "Reduced motion disabled.",
              )
            }
            className="mt-1 h-4 w-4 accent-accent"
          />
        </label>
      </section>

      {/* Study preferences */}
      <section className="rounded-card border border-line bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-ink">Study preferences</h2>
          <span className="rounded-full bg-surface-muted px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
            Saved locally
          </span>
        </div>
        <p className="mt-1 text-sm text-ink-muted">
          Calm defaults with no streak shaming, countdown pressure, or penalties.
        </p>

        <div className="mt-5 space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="daily-goal" className="text-sm font-medium text-ink">
                Suggested daily pace
              </label>
              <span className="font-mono text-sm font-semibold text-mineral">
                {settings.dailyGoalLessons} lesson{settings.dailyGoalLessons === 1 ? "" : "s"} / day
              </span>
            </div>
            <input
              id="daily-goal"
              type="range"
              min={1}
              max={5}
              step={1}
              value={settings.dailyGoalLessons}
              onChange={(event) =>
                updateSettings(
                  { ...settings, dailyGoalLessons: Number(event.target.value) },
                  `Suggested pace set to ${event.target.value} lesson(s) per day.`,
                )
              }
              className="mt-2 w-full accent-mineral"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-ink-muted">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
            </div>
          </div>

          <label className="flex items-start justify-between gap-4 border-t border-line pt-4">
            <span>
              <span className="block text-sm font-medium text-ink">Show hints automatically</span>
              <span className="block text-xs text-ink-muted">
                Reveal exercise hints right away instead of tucking them behind a button.
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.showHintsAutomatically}
              onChange={(event) =>
                updateSettings(
                  { ...settings, showHintsAutomatically: event.target.checked },
                  event.target.checked
                    ? "Hints will open automatically in lessons."
                    : "Hints will stay collapsed until requested.",
                )
              }
              className="mt-1 h-4 w-4 accent-accent"
            />
          </label>

          <div className="border-t border-line pt-4">
            <label htmlFor="teaching-tone" className="block text-sm font-medium text-ink">
              Preferred teaching tone
            </label>
            <p className="mt-0.5 text-xs text-ink-muted">
              Tone preference is stored for when local tutoring is enabled. Personalities change
              tone only — never lesson facts or citations.
            </p>
            <select
              id="teaching-tone"
              value={settings.teachingTone}
              onChange={(event) =>
                updateSettings(
                  {
                    ...settings,
                    teachingTone: event.target.value as WebSettings["teachingTone"],
                  },
                  "Teaching tone preference updated.",
                )
              }
              className="mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 sm:max-w-sm"
            >
              {TEACHING_TONES.map((tone) => (
                <option key={tone.id} value={tone.id}>
                  {tone.name} — {tone.description}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Content mode & privacy */}
      <section className="rounded-card border border-line bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-ink">Content source &amp; data</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mineral-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-mineral">
            Seeded · Offline
          </span>
        </div>

        <dl className="mt-4 divide-y divide-line text-sm">
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="font-medium text-ink">Content provider</dt>
            <dd className="font-mono text-ink-muted">seeded (static JSON at build time)</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="font-medium text-ink">AI / model calls</dt>
            <dd className="font-mono text-ink-muted">Disabled (no API keys, no network)</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="font-medium text-ink">Completed lessons stored locally</dt>
            <dd className="font-mono text-ink-muted">{completedCount}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
            <dt className="font-medium text-ink">Pricing / license</dt>
            <dd className="text-ink-muted">MIT open source · Free forever · No billing</dd>
          </div>
        </dl>

        <div className="mt-5 border-t border-line pt-4">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              disabled={completedCount === 0}
              className="rounded-lg border border-err/40 bg-err-soft px-3 py-2 text-sm font-medium text-err transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset local progress
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-err/40 bg-err-soft p-3">
              <span className="text-sm text-err">
                Clear {completedCount} completed lesson record{completedCount === 1 ? "" : "s"} from
                this browser?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="rounded-lg bg-err px-3 py-1.5 text-sm font-medium text-canvas"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
