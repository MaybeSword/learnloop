import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CourseSchema, LessonSchema, type Course, type Lesson } from "@learnloop/schema";
import type { ContentProvider, GenerateLessonRequest } from "../provider.js";
import { LessonNotFoundError } from "../provider.js";

const here = path.dirname(fileURLToPath(import.meta.url));
// packages/content/src/providers -> repo root -> content/seed
export const DEFAULT_SEED_ROOT = path.resolve(here, "../../../../content/seed");

export interface SeededContentProviderOptions {
  /** Root of the seed directory; defaults to <repo>/content/seed. */
  seedRoot?: string;
}

/**
 * Reads pre-written courses and lessons from JSON files under
 * `content/seed/courses/*.json` and `content/seed/lessons/*.json`.
 * No model, no network: this is the always-available offline mode.
 */
export class SeededContentProvider implements ContentProvider {
  readonly source = "seeded" as const;
  private readonly seedRoot: string;

  constructor(options: SeededContentProviderOptions = {}) {
    this.seedRoot = options.seedRoot ?? DEFAULT_SEED_ROOT;
  }

  async listCourseSlugs(): Promise<string[]> {
    const dir = path.join(this.seedRoot, "courses");
    const files = await readdir(dir).catch(() => [] as string[]);
    return files.filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
  }

  async loadCourse(slug: string): Promise<Course> {
    const file = path.join(this.seedRoot, "courses", `${slug}.json`);
    const raw = await readFile(file, "utf-8");
    return CourseSchema.parse(JSON.parse(raw));
  }

  async loadLesson(lessonId: string): Promise<Lesson> {
    const file = path.join(this.seedRoot, "lessons", `${lessonId}.json`);
    let raw: string;
    try {
      raw = await readFile(file, "utf-8");
    } catch {
      throw new LessonNotFoundError(lessonId);
    }
    return LessonSchema.parse(JSON.parse(raw));
  }

  async generateLesson(request: GenerateLessonRequest): Promise<Lesson> {
    return this.loadLesson(request.lessonId);
  }
}
