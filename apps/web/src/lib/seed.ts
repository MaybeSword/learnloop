import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_SEED_ROOT, SeededContentProvider } from "@learnloop/content";
import {
  validateCourseReferences,
  type Course,
  type ExerciseType,
  type Lesson,
} from "@learnloop/schema";
import { countLessonExercises, getLessonExerciseTypes } from "./lessonMeta";

const here = path.dirname(fileURLToPath(import.meta.url));

function hasCourseFiles(dir: string): boolean {
  const coursesDir = path.join(dir, "courses");
  if (!existsSync(coursesDir)) return false;
  try {
    return readdirSync(coursesDir).some((file) => file.endsWith(".json"));
  } catch {
    return false;
  }
}

/**
 * Resolves the seed directory used by `SeededContentProvider`.
 * Prefers the monorepo's `content/seed` directory when populated; otherwise
 * falls back to `apps/web/data/seed` so the static web companion builds cleanly
 * on its own.
 */
export function resolveWebSeedRoot(): string {
  if (hasCourseFiles(DEFAULT_SEED_ROOT)) {
    return DEFAULT_SEED_ROOT;
  }
  const candidates = [
    path.resolve(process.cwd(), "data/seed"),
    path.resolve(process.cwd(), "apps/web/data/seed"),
    path.resolve(here, "../../data/seed"),
  ];
  for (const candidate of candidates) {
    if (hasCourseFiles(candidate)) {
      return candidate;
    }
  }
  return candidates[0] ?? DEFAULT_SEED_ROOT;
}

export function createWebSeedProvider(seedRoot: string = resolveWebSeedRoot()): SeededContentProvider {
  return new SeededContentProvider({ seedRoot });
}

export interface CourseSummary {
  slug: string;
  course: Course;
  unitCount: number;
  conceptCount: number;
  lessonIds: string[];
  totalExercises: number;
  exerciseTypes: ExerciseType[];
}

export interface LessonEntry {
  lesson: Lesson;
  courseSlug: string;
  courseId: string;
  courseTitle: string;
  courseSource: Course["source"];
  unitTitle: string;
  conceptTitle: string;
  conceptSummary?: string;
  exerciseCount: number;
  exerciseTypes: ExerciseType[];
  prevLessonId?: string;
  nextLessonId?: string;
}

export async function getAllCourseSummaries(seedRoot?: string): Promise<CourseSummary[]> {
  const provider = createWebSeedProvider(seedRoot);
  const slugs = (await provider.listCourseSlugs()).sort((a, b) => a.localeCompare(b));
  const summaries: CourseSummary[] = [];

  for (const slug of slugs) {
    const course = await provider.loadCourse(slug);
    const refErrors = validateCourseReferences(course);
    if (refErrors.length > 0) {
      throw new Error(`Invalid course references in "${slug}": ${refErrors.join(" ")}`);
    }

    const lessonIds: string[] = [];
    const typeSet = new Set<ExerciseType>();
    let conceptCount = 0;
    let totalExercises = 0;

    for (const unit of course.units) {
      conceptCount += unit.concepts.length;
      for (const lessonRef of unit.lessons) {
        lessonIds.push(lessonRef.id);
        const lesson = await provider.loadLesson(lessonRef.id);
        totalExercises += countLessonExercises(lesson);
        for (const t of getLessonExerciseTypes(lesson)) {
          typeSet.add(t);
        }
      }
    }

    summaries.push({
      slug,
      course,
      unitCount: course.units.length,
      conceptCount,
      lessonIds,
      totalExercises,
      exerciseTypes: Array.from(typeSet),
    });
  }

  return summaries;
}

export async function getCourseSummaryBySlug(
  slug: string,
  seedRoot?: string,
): Promise<CourseSummary | undefined> {
  const all = await getAllCourseSummaries(seedRoot);
  return all.find((item) => item.slug === slug);
}

export async function getAllLessonEntries(seedRoot?: string): Promise<LessonEntry[]> {
  const provider = createWebSeedProvider(seedRoot);
  const summaries = await getAllCourseSummaries(seedRoot);
  const entries: LessonEntry[] = [];

  for (const summary of summaries) {
    const flatRefs: Array<{
      lessonId: string;
      unitTitle: string;
      conceptId: string | undefined;
      conceptTitle: string;
      conceptSummary: string | undefined;
    }> = [];

    for (const unit of summary.course.units) {
      const conceptMap = new Map(unit.concepts.map((c) => [c.id, c]));
      for (const lessonRef of unit.lessons) {
        const primaryConceptId = lessonRef.conceptIds[0];
        const concept = primaryConceptId ? conceptMap.get(primaryConceptId) : undefined;
        flatRefs.push({
          lessonId: lessonRef.id,
          unitTitle: unit.title,
          conceptId: primaryConceptId,
          conceptTitle: concept?.title ?? primaryConceptId ?? lessonRef.title,
          conceptSummary: concept?.summary,
        });
      }
    }

    for (let i = 0; i < flatRefs.length; i++) {
      const ref = flatRefs[i];
      if (!ref) continue;
      const lesson = await provider.loadLesson(ref.lessonId);
      const prev = flatRefs[i - 1]?.lessonId;
      const next = flatRefs[i + 1]?.lessonId;
      const entry: LessonEntry = {
        lesson,
        courseSlug: summary.slug,
        courseId: summary.course.id,
        courseTitle: summary.course.title,
        courseSource: summary.course.source,
        unitTitle: ref.unitTitle,
        conceptTitle: ref.conceptTitle,
        exerciseCount: countLessonExercises(lesson),
        exerciseTypes: getLessonExerciseTypes(lesson),
      };
      if (ref.conceptSummary !== undefined) {
        entry.conceptSummary = ref.conceptSummary;
      }
      if (prev !== undefined) {
        entry.prevLessonId = prev;
      }
      if (next !== undefined) {
        entry.nextLessonId = next;
      }
      entries.push(entry);
    }
  }

  return entries;
}

export async function getLessonEntryById(
  lessonId: string,
  seedRoot?: string,
): Promise<LessonEntry | undefined> {
  const entries = await getAllLessonEntries(seedRoot);
  return entries.find((entry) => entry.lesson.id === lessonId);
}
