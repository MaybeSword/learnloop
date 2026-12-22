import { z } from "zod";

/**
 * Course tree: course > units > lessons > concepts.
 * `lessons` here are lightweight references (id/title/conceptIds); the full
 * teachable Lesson body (with sections) lives in LessonSchema (lesson.ts).
 */
export const ConceptSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().optional(),
});
export type Concept = z.infer<typeof ConceptSchema>;

export const LessonRefSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  conceptIds: z.array(z.string().min(1)).min(1),
});
export type LessonRef = z.infer<typeof LessonRefSchema>;

export const UnitSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  concepts: z.array(ConceptSchema).min(1),
  lessons: z.array(LessonRefSchema).min(1),
});
export type Unit = z.infer<typeof UnitSchema>;

export const CourseSourceSchema = z.enum(["seeded", "template", "ollama", "openai_compatible"]);
export type CourseSource = z.infer<typeof CourseSourceSchema>;

export const CourseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  source: CourseSourceSchema,
  units: z.array(UnitSchema).min(1),
});
export type Course = z.infer<typeof CourseSchema>;

/**
 * Every conceptId referenced by a lesson must exist somewhere in the unit's
 * concept list, and every lesson id referenced within a unit must be unique.
 */
export function validateCourseReferences(course: Course): string[] {
  const errors: string[] = [];
  for (const unit of course.units) {
    const conceptIds = new Set(unit.concepts.map((c) => c.id));
    const seenLessonIds = new Set<string>();
    for (const lesson of unit.lessons) {
      if (seenLessonIds.has(lesson.id)) {
        errors.push(`Unit "${unit.id}" has duplicate lesson id "${lesson.id}".`);
      }
      seenLessonIds.add(lesson.id);
      for (const conceptId of lesson.conceptIds) {
        if (!conceptIds.has(conceptId)) {
          errors.push(
            `Unit "${unit.id}" lesson "${lesson.id}" references unknown concept "${conceptId}".`,
          );
        }
      }
    }
  }
  return errors;
}
