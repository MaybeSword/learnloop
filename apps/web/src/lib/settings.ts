export type ThemePreference = "system" | "light" | "dark";

export type TeachingToneId =
  | "encouraging_coach"
  | "drill_sergeant"
  | "calm_mentor"
  | "witty_friend"
  | "socratic_guide"
  | "cheerful_cheerleader"
  | "no_nonsense_pro"
  | "storyteller"
  | "zen_minimalist";

export interface TeachingToneOption {
  id: TeachingToneId;
  name: string;
  description: string;
}

/**
 * Mirrors the 9 tone-only personalities used across Plinth.
 * Tone adjusts phrasing preferences only — never lesson facts or citations.
 */
export const TEACHING_TONES: readonly TeachingToneOption[] = [
  { id: "calm_mentor", name: "Calm Mentor", description: "Measured, patient, unhurried." },
  { id: "encouraging_coach", name: "Encouraging Coach", description: "Warm, steady, effort-focused." },
  { id: "no_nonsense_pro", name: "No-Nonsense Pro", description: "Terse, direct, facts only." },
  { id: "socratic_guide", name: "Socratic Guide", description: "Leads with short questions." },
  { id: "storyteller", name: "Storyteller", description: "Frames concepts as brief scenes." },
  { id: "zen_minimalist", name: "Zen Minimalist", description: "Spare, quiet, few extra words." },
  { id: "witty_friend", name: "Witty Friend", description: "Light tone around mistakes." },
  { id: "drill_sergeant", name: "Drill Sergeant", description: "Blunt and high tempo." },
  {
    id: "cheerful_cheerleader",
    name: "Cheerful Cheerleader",
    description: "Upbeat and celebratory.",
  },
] as const;

export interface WebSettings {
  theme: ThemePreference;
  teachingTone: TeachingToneId;
  dailyGoalLessons: number;
  showHintsAutomatically: boolean;
  reducedMotion: boolean;
}

export const SETTINGS_STORAGE_KEY = "plinth.web.settings.v1";

export const DEFAULT_SETTINGS: WebSettings = {
  theme: "system",
  teachingTone: "calm_mentor",
  dailyGoalLessons: 1,
  showHintsAutomatically: false,
  reducedMotion: false,
};

const VALID_THEMES = new Set<ThemePreference>(["system", "light", "dark"]);
const VALID_TONES = new Set<TeachingToneId>(TEACHING_TONES.map((tone) => tone.id));

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function clampDailyGoal(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_SETTINGS.dailyGoalLessons;
  }
  return Math.min(5, Math.max(1, Math.round(value)));
}

export function sanitizeSettings(input: unknown): WebSettings {
  if (typeof input !== "object" || input === null) {
    return { ...DEFAULT_SETTINGS };
  }
  const candidate = input as Record<string, unknown>;
  const themeRaw = candidate["theme"];
  const toneRaw = candidate["teachingTone"];
  const hintsRaw = candidate["showHintsAutomatically"];
  const motionRaw = candidate["reducedMotion"];

  return {
    theme:
      typeof themeRaw === "string" && VALID_THEMES.has(themeRaw as ThemePreference)
        ? (themeRaw as ThemePreference)
        : DEFAULT_SETTINGS.theme,
    teachingTone:
      typeof toneRaw === "string" && VALID_TONES.has(toneRaw as TeachingToneId)
        ? (toneRaw as TeachingToneId)
        : DEFAULT_SETTINGS.teachingTone,
    dailyGoalLessons: clampDailyGoal(candidate["dailyGoalLessons"]),
    showHintsAutomatically:
      typeof hintsRaw === "boolean" ? hintsRaw : DEFAULT_SETTINGS.showHintsAutomatically,
    reducedMotion:
      typeof motionRaw === "boolean" ? motionRaw : DEFAULT_SETTINGS.reducedMotion,
  };
}

export function parseSettings(raw: string | null): WebSettings {
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function getBrowserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadSettings(storage: StorageLike | null = getBrowserStorage()): WebSettings {
  if (!storage) return { ...DEFAULT_SETTINGS };
  return parseSettings(storage.getItem(SETTINGS_STORAGE_KEY));
}

export function saveSettings(
  settings: WebSettings,
  storage: StorageLike | null = getBrowserStorage(),
): WebSettings {
  const clean = sanitizeSettings(settings);
  if (storage) {
    try {
      storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore quota/privacy-mode storage errors in static companion.
    }
  }
  return clean;
}

export function applyThemePreference(theme: ThemePreference): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const prefersDark =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const shouldUseDark = theme === "dark" || (theme === "system" && prefersDark);
  root.classList.toggle("dark", shouldUseDark);
}
