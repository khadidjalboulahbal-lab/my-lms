// Files attached to a lesson are stored in the private "lesson-files" store,
// in a folder per training: <training id>/<lesson id>/<file>.
export type LessonFile = { name: string; path: string; size?: number };

export const LESSON_FILES_BUCKET = "lesson-files";
export const MAX_FILE_BYTES = 50 * 1024 * 1024;

export function asLessonFiles(value: unknown): LessonFile[] {
  return Array.isArray(value)
    ? value.filter((f): f is LessonFile => typeof f?.name === "string" && typeof f?.path === "string")
    : [];
}

export function formatSize(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
