"use client";

import Link from "next/link";
import { useState } from "react";
import { COURSE_PROMPT } from "@/lib/coursePrompt";

export default function PromptPage() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(COURSE_PROMPT);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">Make a course with your chatbot</h1>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-muted sm:text-base">
          <li>Click "Copy prompt" below.</li>
          <li>Open any AI chatbot and paste it in. Replace the topic line with what you want to learn.</li>
          <li>Copy the whole answer, then go to <Link className="text-mineral underline" href="/add-course/">Add a course</Link> and paste it there.</li>
        </ol>
      </header>
      <button
        type="button"
        onClick={copy}
        className="rounded-md bg-mineral px-4 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        {copied ? "Copied" : "Copy prompt"}
      </button>
      <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-card border border-line bg-surface-muted p-4 font-mono text-xs text-ink">
        {COURSE_PROMPT}
      </pre>
    </div>
  );
}
