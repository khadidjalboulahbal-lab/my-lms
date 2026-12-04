import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteLesson, removeLessonFile } from "@/app/trainings/actions";
import { ConfirmButton } from "@/components/builder/ConfirmButton";
import { FileUploader } from "@/components/builder/FileUploader";
import { LessonForm } from "@/components/builder/LessonForm";
import { card, smallButton } from "@/components/builder/styles";
import { LessonView, type FileLink } from "@/components/LessonView";
import type { Messages } from "@/i18n/messages";
import { getMessages } from "@/i18n/server";
import { requireTrainer } from "@/lib/auth";
import { asLessonFiles, formatSize, LESSON_FILES_BUCKET, type LessonFile } from "@/lib/lesson-files";
import { createClient } from "@/lib/supabase/server";
import { videoEmbedUrl } from "@/lib/video";

export const instant = false;

type LessonRow = { id: string; title: string; body: string; video_url: string | null };

export default async function LessonEditorPage({ params }: PageProps<"/trainings/[trainingId]/lessons/[lessonId]">) {
  const me = await requireTrainer();
  const { trainingId, lessonId } = await params;
  const { t } = await getMessages();
  const supabase = await createClient();

  const { data } = await supabase
    .from("lessons")
    .select("id, title, body, video_url, files, modules!inner(training_id, trainings!inner(trainer_id))")
    .eq("id", lessonId)
    .eq("modules.training_id", trainingId)
    .maybeSingle();
  const lesson = data as unknown as
    | (LessonRow & { files: unknown; modules: { trainings: { trainer_id: string } } })
    | null;
  if (!lesson || (lesson.modules.trainings.trainer_id !== me.id && me.role !== "admin")) notFound();

  const files = asLessonFiles(lesson.files);
  // Private files: create download links that work for one hour.
  const links: FileLink[] = files.length
    ? await supabase.storage
        .from(LESSON_FILES_BUCKET)
        .createSignedUrls(files.map((f) => f.path), 3600, { download: true })
        .then(({ data: signed }) =>
          files.map((f, i) => ({ name: f.name, size: f.size, url: signed?.[i]?.signedUrl ?? null })),
        )
    : [];

  return <LessonEditorView t={t} trainingId={trainingId} lesson={lesson} files={files} links={links} />;
}

export function LessonEditorView({
  t,
  trainingId,
  lesson,
  files,
  links,
}: {
  t: Messages;
  trainingId: string;
  lesson: LessonRow;
  files: LessonFile[];
  links: FileLink[];
}) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-5 py-10">
      <div>
        <Link href={`/trainings/${trainingId}`} className="text-sm text-teal-800 underline">
          <span className="inline-block rtl:rotate-180">←</span> {t.lessonBack}
        </Link>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl" dir="auto">{lesson.title}</h1>
      </div>

      <section className={card}>
        <h2 className="mb-4 text-lg font-semibold">{t.lessonContent}</h2>
        <LessonForm t={t} trainingId={trainingId} lesson={lesson} />
      </section>

      <section className={card}>
        <h2 className="mb-3 text-lg font-semibold">{t.filesTitle}</h2>
        {files.length === 0 ? (
          <p className="mb-3 text-sm text-slate-500">{t.filesNone}</p>
        ) : (
          <ul className="mb-4 divide-y divide-slate-100 rounded-lg border border-slate-200">
            {files.map((f) => (
              <li key={f.path} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <span className="min-w-0 truncate">
                  <span dir="auto">📄 {f.name}</span>{" "}
                  <span className="text-xs text-slate-500" dir="ltr">{formatSize(f.size)}</span>
                </span>
                <form action={removeLessonFile}>
                  <input type="hidden" name="lesson_id" value={lesson.id} />
                  <input type="hidden" name="training_id" value={trainingId} />
                  <input type="hidden" name="path" value={f.path} />
                  <ConfirmButton message={t.confirmDeleteFile} label={t.delete} className={`${smallButton} hover:text-red-700`}>
                    ✕
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
        <FileUploader t={t} trainingId={trainingId} lessonId={lesson.id} />
      </section>

      <section className={`${card} border-dashed`}>
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-500">{t.previewTitle}</p>
        <LessonView t={t} title={lesson.title} body={lesson.body} embedUrl={videoEmbedUrl(lesson.video_url)} files={links} />
      </section>

      <form action={deleteLesson} className="text-end">
        <input type="hidden" name="id" value={lesson.id} />
        <input type="hidden" name="training_id" value={trainingId} />
        <input type="hidden" name="from_lesson_page" value="1" />
        <ConfirmButton message={t.confirmDeleteLesson} className="rounded-lg px-3 py-2 text-sm text-red-700 underline hover:bg-red-50">
          {t.delete}
        </ConfirmButton>
      </form>
    </div>
  );
}
