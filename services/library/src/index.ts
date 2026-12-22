import { writeFile } from "node:fs/promises";
import { CourseSchema, validateCourseReferences } from "@learnloop/schema";
import { z } from "zod";

export const OpenLicenseSchema = z.enum(["MIT", "CC-BY-SA", "CC0"]);
const identifier = z.string().trim().min(1);

export const RatingSchema = z.object({
  courseId: identifier,
  reviewerId: identifier,
  stars: z.number().int().min(1).max(5),
});
export type Rating = z.infer<typeof RatingSchema>;

export const AccuracyReportSchema = z.object({
  courseId: identifier,
  lessonId: identifier.optional(),
  issue: identifier,
  correction: identifier.optional(),
  status: z.enum(["open", "resolved", "dismissed"]).default("open"),
});
export type AccuracyReport = z.infer<typeof AccuracyReportSchema>;

const entrySchema = CourseSchema.extend({
  license: OpenLicenseSchema.optional(),
  remixOf: identifier.optional(),
}).superRefine((course, ctx) => {
  for (const message of validateCourseReferences(course)) {
    ctx.addIssue({ code: "custom", message });
  }
  if (course.remixOf && (!course.license || course.remixOf === course.id)) {
    ctx.addIssue({
      code: "custom",
      message: "A remix requires an open license and a distinct source id",
    });
  }
});
export type LibraryCourse = z.infer<typeof entrySchema>;

export function importCourse(json: string): LibraryCourse {
  return entrySchema.parse(JSON.parse(json));
}

export function exportCourse(course: LibraryCourse): string {
  return JSON.stringify(entrySchema.parse(course), null, 2);
}

export function remixCourse(source: LibraryCourse, id: string, title: string): LibraryCourse {
  const original = entrySchema.parse(source);
  if (!original.license) throw new Error("Remixing requires an open license");
  return entrySchema.parse({
    ...original,
    id: identifier.parse(id),
    title: identifier.parse(title),
    remixOf: original.id,
  });
}

export class CourseLibrary {
  private readonly courses = new Map<string, LibraryCourse>();

  add(course: LibraryCourse): void {
    const entry = entrySchema.parse(course);
    if (this.courses.has(entry.id)) throw new Error("Duplicate course id");
    this.courses.set(entry.id, entry);
  }

  get(id: string): LibraryCourse | undefined {
    return structuredClone(this.courses.get(id));
  }

  list(): LibraryCourse[] {
    return structuredClone([...this.courses.values()]);
  }

  remove(id: string): boolean {
    return this.courses.delete(id);
  }
}

// Only explicitly selected, openly licensed courses enter the static catalog.
export async function writePublicIndex(path: string, selected: LibraryCourse[]): Promise<void> {
  const library = new CourseLibrary();
  for (const course of selected) library.add(course);
  const entries = library.list().map(({ id, title, description, license, remixOf, units }) => ({
    id,
    title,
    description,
    license: OpenLicenseSchema.parse(license),
    remixOf,
    lessonCount: units.reduce((count, unit) => count + unit.lessons.length, 0),
  }));
  entries.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  await writeFile(path, JSON.stringify(entries, null, 2) + "\n", "utf8");
}
