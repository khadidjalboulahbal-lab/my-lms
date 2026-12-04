"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addLessonFile } from "@/app/trainings/actions";
import { fill, type Messages } from "@/i18n/messages";
import { LESSON_FILES_BUCKET, MAX_FILE_BYTES } from "@/lib/lesson-files";
import { createClient } from "@/lib/supabase/client";

const ACCEPT = ".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.odt,.odp,.txt,.jpg,.jpeg,.png,.mp3,.m4a";

// Keeps the stored name safe for web addresses; the original name is kept for display.
function safeName(name: string) {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, "") : "";
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFKD")
    .replace(/[^\w-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "file"}${ext}`;
}

export function FileUploader({ t, trainingId, lessonId }: { t: Messages; trainingId: string; lessonId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const supabase = createClient();
    const problems: string[] = [];
    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_BYTES) {
        problems.push(fill(t.filesTooBig, { name: file.name }));
        continue;
      }
      setStatus(fill(t.filesUploading, { name: file.name }));
      const path = `${trainingId}/${lessonId}/${Date.now()}-${safeName(file.name)}`;
      const { error } = await supabase.storage
        .from(LESSON_FILES_BUCKET)
        .upload(path, file, { contentType: file.type || undefined, upsert: false });
      if (error) {
        problems.push(fill(t.filesFailed, { name: file.name }));
        continue;
      }
      await addLessonFile(lessonId, trainingId, { name: file.name, path, size: file.size });
    }
    setStatus(null);
    setErrors(problems);
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-teal-700 px-4 py-2.5 text-sm font-medium text-teal-800 hover:bg-teal-50">
        <span aria-hidden>＋</span>
        {t.filesUpload}
        <input
          type="file"
          multiple
          accept={ACCEPT}
          className="sr-only"
          disabled={status !== null}
          onChange={(e) => {
            void upload(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <p className="text-xs text-slate-500">{t.filesHint}</p>
      {status && <p className="text-sm text-slate-600">{status}</p>}
      {errors.map((e) => (
        <p key={e} role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {e}
        </p>
      ))}
    </div>
  );
}
