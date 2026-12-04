"use server";

// Everything the training builder saves. The database's privacy rules check
// that the person owns the training (or is the admin) on every change.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Messages } from "@/i18n/messages";
import { requireTrainer } from "@/lib/auth";
import { asLessonFiles, LESSON_FILES_BUCKET, type LessonFile } from "@/lib/lesson-files";
import { createClient } from "@/lib/supabase/server";
import { videoEmbedUrl } from "@/lib/video";

export type SaveState = { error?: keyof Messages; saved?: number };

function str(formData: FormData, name: string) {
  return (formData.get(name)?.toString() ?? "").trim();
}
function int(formData: FormData, name: string): number | null {
  const v = str(formData, name);
  if (v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : null;
}
const editorPath = (trainingId: string) => `/trainings/${trainingId}`;

// ---------- Trainings ----------

export async function createTraining(formData: FormData) {
  const me = await requireTrainer();
  const title = str(formData, "title");
  if (!title) return;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("trainings")
    .insert({ title, trainer_id: me.id })
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not create the training");
  redirect(editorPath(data.id));
}

export async function updateTraining(_prev: SaveState, formData: FormData): Promise<SaveState> {
  await requireTrainer();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!title) return { error: "errMissingFields" };
  const hoursText = str(formData, "hours").replace(",", ".");
  const hours = hoursText === "" ? null : Number(hoursText);
  const clampPct = (n: number | null) => (n === null ? null : Math.min(100, Math.max(0, n)));

  const supabase = await createClient();
  const { error } = await supabase
    .from("trainings")
    .update({
      title,
      description: str(formData, "description"),
      hours: hours !== null && Number.isFinite(hours) ? hours : null,
      cert_min_attendance: clampPct(int(formData, "cert_min_attendance")) ?? 0,
      cert_require_all_tasks: formData.get("cert_require_all_tasks") === "on",
      cert_min_quiz_percent: clampPct(int(formData, "cert_min_quiz_percent")),
    })
    .eq("id", id);
  if (error) return { error: "errGeneric" };
  revalidatePath(editorPath(id));
  return { saved: Date.now() };
}

export async function deleteTraining(formData: FormData) {
  await requireTrainer();
  const id = str(formData, "id");
  const supabase = await createClient();
  // Remove the training's files from storage too.
  const { data: lessons } = await supabase
    .from("lessons")
    .select("files, modules!inner(training_id)")
    .eq("modules.training_id", id);
  const paths = (lessons ?? []).flatMap((l) => asLessonFiles(l.files).map((f) => f.path));
  if (paths.length) await supabase.storage.from(LESSON_FILES_BUCKET).remove(paths);
  await supabase.from("trainings").delete().eq("id", id);
  revalidatePath("/trainings");
  redirect("/trainings");
}

// ---------- Ordering (shared by modules and lessons) ----------

async function move(table: "modules" | "lessons", parentColumn: "training_id" | "module_id", id: string, direction: "up" | "down") {
  const supabase = await createClient();
  const { data: row } = await supabase.from(table).select(`id, ${parentColumn}`).eq("id", id).single();
  if (!row) return;
  const parentId = (row as Record<string, string>)[parentColumn];
  const { data: siblings } = await supabase
    .from(table)
    .select("id")
    .eq(parentColumn, parentId)
    .order("position")
    .order("created_at");
  if (!siblings) return;
  const ids = siblings.map((s) => s.id);
  const i = ids.indexOf(id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  // Renumber everything so positions are always 0, 1, 2, …
  await Promise.all(ids.map((rowId, position) => supabase.from(table).update({ position }).eq("id", rowId)));
}

async function nextPosition(table: "modules" | "lessons", parentColumn: string, parentId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from(table)
    .select("position")
    .eq(parentColumn, parentId)
    .order("position", { ascending: false })
    .limit(1);
  return data && data.length ? data[0].position + 1 : 0;
}

// ---------- Modules ----------

export async function addModule(formData: FormData) {
  await requireTrainer();
  const trainingId = str(formData, "training_id");
  const title = str(formData, "title");
  if (!title) return;
  const supabase = await createClient();
  await supabase.from("modules").insert({
    training_id: trainingId,
    title,
    position: await nextPosition("modules", "training_id", trainingId),
  });
  revalidatePath(editorPath(trainingId));
}

export async function renameModule(formData: FormData) {
  await requireTrainer();
  const title = str(formData, "title");
  if (!title) return;
  const supabase = await createClient();
  await supabase.from("modules").update({ title }).eq("id", str(formData, "id"));
  revalidatePath(editorPath(str(formData, "training_id")));
}

export async function moveModule(formData: FormData) {
  await requireTrainer();
  await move("modules", "training_id", str(formData, "id"), str(formData, "direction") === "up" ? "up" : "down");
  revalidatePath(editorPath(str(formData, "training_id")));
}

export async function deleteModule(formData: FormData) {
  await requireTrainer();
  const id = str(formData, "id");
  const supabase = await createClient();
  const { data: lessons } = await supabase.from("lessons").select("files").eq("module_id", id);
  const paths = (lessons ?? []).flatMap((l) => asLessonFiles(l.files).map((f) => f.path));
  if (paths.length) await supabase.storage.from(LESSON_FILES_BUCKET).remove(paths);
  await supabase.from("modules").delete().eq("id", id);
  revalidatePath(editorPath(str(formData, "training_id")));
}

// ---------- Lessons ----------

export async function addLesson(formData: FormData) {
  await requireTrainer();
  const moduleId = str(formData, "module_id");
  const title = str(formData, "title");
  if (!title) return;
  const supabase = await createClient();
  await supabase.from("lessons").insert({
    module_id: moduleId,
    title,
    position: await nextPosition("lessons", "module_id", moduleId),
  });
  revalidatePath(editorPath(str(formData, "training_id")));
}

export async function moveLesson(formData: FormData) {
  await requireTrainer();
  await move("lessons", "module_id", str(formData, "id"), str(formData, "direction") === "up" ? "up" : "down");
  revalidatePath(editorPath(str(formData, "training_id")));
}

export async function deleteLesson(formData: FormData) {
  await requireTrainer();
  const id = str(formData, "id");
  const supabase = await createClient();
  const { data: lesson } = await supabase.from("lessons").select("files").eq("id", id).single();
  const paths = asLessonFiles(lesson?.files).map((f) => f.path);
  if (paths.length) await supabase.storage.from(LESSON_FILES_BUCKET).remove(paths);
  await supabase.from("lessons").delete().eq("id", id);
  const trainingId = str(formData, "training_id");
  revalidatePath(editorPath(trainingId));
  if (formData.get("from_lesson_page")) redirect(editorPath(trainingId));
}

export async function updateLesson(_prev: SaveState, formData: FormData): Promise<SaveState> {
  await requireTrainer();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!title) return { error: "errMissingFields" };
  const video = str(formData, "video_url");
  if (video && !videoEmbedUrl(video)) return { error: "errVideo" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("lessons")
    .update({ title, body: str(formData, "body"), video_url: video || null })
    .eq("id", id);
  if (error) return { error: "errGeneric" };
  revalidatePath(`${editorPath(str(formData, "training_id"))}/lessons/${id}`);
  return { saved: Date.now() };
}

// Called after the browser has uploaded a file to storage.
export async function addLessonFile(lessonId: string, trainingId: string, file: LessonFile) {
  await requireTrainer();
  if (!file.path.startsWith(`${trainingId}/${lessonId}/`)) throw new Error("Wrong folder");
  const supabase = await createClient();
  const { data: lesson } = await supabase.from("lessons").select("files").eq("id", lessonId).single();
  if (!lesson) throw new Error("Lesson not found");
  const files = [...asLessonFiles(lesson.files), { name: file.name, path: file.path, size: file.size }];
  await supabase.from("lessons").update({ files }).eq("id", lessonId);
  revalidatePath(`${editorPath(trainingId)}/lessons/${lessonId}`);
}

export async function removeLessonFile(formData: FormData) {
  await requireTrainer();
  const lessonId = str(formData, "lesson_id");
  const trainingId = str(formData, "training_id");
  const path = str(formData, "path");
  const supabase = await createClient();
  const { data: lesson } = await supabase.from("lessons").select("files").eq("id", lessonId).single();
  if (!lesson) return;
  const files = asLessonFiles(lesson.files).filter((f) => f.path !== path);
  await supabase.from("lessons").update({ files }).eq("id", lessonId);
  await supabase.storage.from(LESSON_FILES_BUCKET).remove([path]);
  revalidatePath(`${editorPath(trainingId)}/lessons/${lessonId}`);
}
