"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadImported, parseCourseBundle, saveImported, type ImportedCourse } from "@/lib/importCourse";

type Preview = Extract<ReturnType<typeof parseCourseBundle>, { ok: true }>["value"];

export default function AddCoursePage() {
  const [text, setText] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [saved, setSaved] = useState<ImportedCourse[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setSaved(loadImported());
  }, []);

  function check() {
    setMessage(null);
    const result = parseCourseBundle(text);
    if (result.ok) {
      setErrors([]);
      setPreview(result.value);
    } else {
      setErrors(result.errors);
      setPreview(null);
    }
  }

  function save() {
    if (!preview) return;
    const without = loadImported().filter((item) => item.course.id !== preview.course.id);
    const next = [...without, preview];
    saveImported(next);
    setSaved(next);
    setMessage(`"${preview.course.title}" is saved in this browser.`);
    setText("");
    setPreview(null);
  }

  function remove(id: string) {
    const next = loadImported().filter((item) => item.course.id !== id);
    saveImported(next);
    setSaved(next);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
        <Link href="/my-courses/" className="hover:text-ink hover:underline">My courses</Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">Add a course</span>
      </div>

      <header className="space-y-2">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">Add a course</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Ask any AI chatbot to make a course using the prompt in{" "}
          <Link className="text-mineral underline" href="/prompt/">the course prompt page</Link>. Copy its
          answer and paste it below. Nothing is sent anywhere: the course is saved in this browser only.
        </p>
      </header>

      <section className="space-y-3 rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
        <label htmlFor="course-text" className="block text-sm font-medium text-ink">
          Paste the chatbot's answer
        </label>
        <textarea
          id="course-text"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setPreview(null);
          }}
          rows={12}
          spellCheck={false}
          placeholder={'{\n  "course": { ... },\n  "lessons": [ ... ]\n}'}
          className="w-full rounded-md border border-line bg-surface-muted p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-mineral"
        />
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={check}
            className="rounded-md bg-mineral px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Check my course
          </button>
          {preview && (
            <button
              type="button"
              onClick={save}
              className="rounded-md border border-mineral px-4 py-2 text-sm font-medium text-mineral hover:bg-mineral-soft"
            >
              Save to my courses
            </button>
          )}
        </div>

        {message && <p className="text-sm text-mineral">{message}</p>}

        {errors.length > 0 && (
          <div role="alert" className="space-y-2 rounded-md border border-warn/40 bg-warn-soft p-4">
            <p className="text-sm font-medium text-ink">
              This course needs a few fixes before it can be saved:
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
            <p className="text-sm text-ink-muted">
              Tip: ask your chatbot, "Fix these problems and send the whole answer again," and paste the new answer.
            </p>
          </div>
        )}

        {preview && (
          <div className="space-y-1 rounded-md border border-line bg-surface-muted p-4">
            <p className="font-medium text-ink">Looks good: {preview.course.title}</p>
            <p className="text-sm text-ink-muted">
              {preview.course.units.length} units · {preview.lessons.length} lessons
            </p>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold text-ink">Saved in this browser</h2>
        {saved.length === 0 ? (
          <p className="text-sm text-ink-muted">No courses added yet.</p>
        ) : (
          <ul className="space-y-2">
            {saved.map((item) => (
              <li key={item.course.id} className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-4">
                <Link className="font-medium text-ink hover:underline" href={`/my-courses/view/?id=${encodeURIComponent(item.course.id)}`}>
                  {item.course.title}
                </Link>
                <button type="button" onClick={() => remove(item.course.id)} className="text-sm text-ink-muted hover:text-ink hover:underline">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
