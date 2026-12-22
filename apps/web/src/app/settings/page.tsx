import type { Metadata } from "next";
import { SettingsPanel } from "@/components/SettingsPanel";

export const metadata: Metadata = {
  title: "Settings — Plinth",
};

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-mineral">Settings</p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Companion preferences
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          Adjust display, pacing, and local browser data. Nothing here requires an account, API key,
          or server call.
        </p>
      </header>

      <SettingsPanel />
    </div>
  );
}
