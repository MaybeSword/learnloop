/**
 * Local design tokens for packages/ui/lesson, used until packages/ui ships a
 * shared token set on main. Framework-agnostic: plain color/spacing values a
 * web or native renderer can map onto its own styling system.
 */

export interface LessonColorTokens {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryText: string;
  correct: string;
  correctSurface: string;
  incorrect: string;
  incorrectSurface: string;
  hint: string;
  hintSurface: string;
}

export const lightLessonTokens: LessonColorTokens = {
  background: "#FFFFFF",
  surface: "#F4F5F7",
  text: "#1A1D21",
  textMuted: "#6B7280",
  border: "#D7DAE0",
  primary: "#3457D5",
  primaryText: "#FFFFFF",
  correct: "#1E8E5A",
  correctSurface: "#E4F6EC",
  incorrect: "#C53030",
  incorrectSurface: "#FBEAEA",
  hint: "#9A6B00",
  hintSurface: "#FFF4D9",
};

export const darkLessonTokens: LessonColorTokens = {
  background: "#14161A",
  surface: "#1E2126",
  text: "#F2F3F5",
  textMuted: "#9AA1AC",
  border: "#30343C",
  primary: "#7C94F5",
  primaryText: "#10121A",
  correct: "#5FD39A",
  correctSurface: "#133324",
  incorrect: "#F28B8B",
  incorrectSurface: "#3A1818",
  hint: "#F3C969",
  hintSurface: "#3A2E10",
};

export const lessonSpacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export type LessonThemeName = "light" | "dark";

export function getLessonTokens(theme: LessonThemeName): LessonColorTokens {
  return theme === "dark" ? darkLessonTokens : lightLessonTokens;
}
