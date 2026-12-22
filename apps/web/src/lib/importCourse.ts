import {
  CourseSchema,
  LessonSchema,
  validateCourseReferences,
  type Course,
  type Lesson,
} from "@learnloop/schema";

export const IMPORTED_STORAGE_KEY = "plinth.web.imported.v1";

/** One course and all of its lessons, as the chatbot prompt asks for. */
export interface ImportedCourse {
  course: Course;
  lessons: Lesson[];
  importedAt: string;
}

export type ImportResult =
  | { ok: true; value: ImportedCourse }
  | { ok: false; errors: string[] };

interface IssueLike {
  path: PropertyKey[];
  message: string;
}

interface ErrorLike {
  issues: IssueLike[];
}

function describePath(path: PropertyKey[]): string {
  if (path.length === 0) return "The file";
  return path
    .map((part) => (typeof part === "number" ? `item ${part + 1}` : String(part)))
    .join(" > ");
}

function zodErrors(error: ErrorLike, label: string): string[] {
  return error.issues.map(
    (issue: IssueLike) => `${label} · ${describePath(issue.path)}: ${issue.message}`,
  );
}

/**
 * Chatbots often wrap the answer in a code fence (```json ... ```) or add a
 * sentence before and after it. Pull out the JSON object in either case.
 */
export function extractJsonText(text: string): string {
  const fence = text.match(/```(?:json|JSON)?\s*\n?([\s\S]*?)```/);
  const body = fence && fence[1] !== undefined ? fence[1] : text;
  const first = body.indexOf("{");
  const last = body.lastIndexOf("}");
  if (first !== -1 && last > first) {
    return body.slice(first, last + 1).trim();
  }
  return body.trim();
}

/**
 * Checks pasted text from a chatbot. Returns plain-language errors that a
 * non-technical person can act on. Never throws.
 */
export function parseCourseBundle(text: string, now: Date = new Date()): ImportResult {
  const trimmed = extractJsonText(text);
  if (trimmed.length === 0) {
    return { ok: false, errors: ["The box is empty. Paste the answer from your chatbot here."] };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(trimmed);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown reason";
    return {
      ok: false,
      errors: [
        `This is not valid JSON (${reason}). Check that you copied the whole answer, from the first { to the last }, and that the chatbot did not add extra words.`,
      ],
    };
  }

  if (typeof raw !== "object" || raw === null || !("course" in raw) || !("lessons" in raw)) {
    return {
      ok: false,
      errors: ['The answer must be one object with two keys: "course" and "lessons".'],
    };
  }
  const bundleData = raw as { course: unknown; lessons: unknown };

  const courseResult = CourseSchema.safeParse(bundleData.course);
  if (!courseResult.success) {
    return { ok: false, errors: zodErrors(courseResult.error, "Course") };
  }
  const course = courseResult.data;

  const lessonsInput = Array.isArray(bundleData.lessons) ? (bundleData.lessons as unknown[]) : null;
  if (!lessonsInput) {
    return { ok: false, errors: ['"lessons" must be a list of lesson objects.'] };
  }

  const errors: string[] = [];
  const lessons: Lesson[] = [];
  lessonsInput.forEach((item: unknown, index: number) => {
    const parsed = LessonSchema.safeParse(item);
    if (!parsed.success) {
      const title =
        typeof item === "object" && item !== null && "title" in item
          ? String((item as { title: unknown }).title)
          : `lesson ${index + 1}`;
      errors.push(...zodErrors(parsed.error, `Lesson "${title}"`));
      return;
    }
    lessons.push(parsed.data);
  });

  errors.push(...validateCourseReferences(course));

  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const conceptIds = new Set(course.units.flatMap((unit) => unit.concepts.map((c) => c.id)));
  for (const unit of course.units) {
    for (const ref of unit.lessons) {
      if (!lessonIds.has(ref.id)) {
        errors.push(`The course lists lesson "${ref.id}", but no lesson with that id is in "lessons".`);
      }
    }
  }
  for (const lesson of lessons) {
    if (!conceptIds.has(lesson.conceptId)) {
      errors.push(`Lesson "${lesson.id}" uses concept "${lesson.conceptId}", which the course does not define.`);
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors: Array.from(new Set(errors)) };
  }

  return {
    ok: true,
    value: { course, lessons, importedAt: now.toISOString() },
  };
}

export function parseImportedList(raw: string | null): ImportedCourse[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    const out: ImportedCourse[] = [];
    for (const item of data) {
      const result = parseCourseBundle(JSON.stringify({ course: (item as ImportedCourse).course, lessons: (item as ImportedCourse).lessons }));
      if (result.ok) {
        out.push({ ...result.value, importedAt: (item as ImportedCourse).importedAt ?? result.value.importedAt });
      }
    }
    return out;
  } catch {
    return [];
  }
}

export function loadImported(): ImportedCourse[] {
  if (typeof window === "undefined") return [];
  return parseImportedList(window.localStorage.getItem(IMPORTED_STORAGE_KEY));
}

export function saveImported(list: ImportedCourse[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(IMPORTED_STORAGE_KEY, JSON.stringify(list));
}
