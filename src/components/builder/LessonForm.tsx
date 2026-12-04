"use client";

import { useActionState } from "react";
import { updateLesson, type SaveState } from "@/app/trainings/actions";
import { Notice } from "@/components/forms";
import type { Messages } from "@/i18n/messages";
import { inputClass, labelClass } from "./styles";

export function LessonForm({
  t,
  trainingId,
  lesson,
}: {
  t: Messages;
  trainingId: string;
  lesson: { id: string; title: string; body: string; video_url: string | null };
}) {
  const [state, action, pending] = useActionState(updateLesson, {} as SaveState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={lesson.id} />
      <input type="hidden" name="training_id" value={trainingId} />
      <label className="block">
        <span className={labelClass}>{t.fieldTitle}</span>
        <input name="title" required dir="auto" defaultValue={lesson.title} className={inputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>{t.fieldVideo}</span>
        <input
          name="video_url"
          type="url"
          dir="ltr"
          placeholder="https://www.youtube.com/watch?v=…"
          defaultValue={lesson.video_url ?? ""}
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-slate-500">{t.fieldVideoHint}</span>
      </label>
      <label className="block">
        <span className={labelClass}>{t.fieldBody}</span>
        <textarea name="body" rows={10} dir="auto" defaultValue={lesson.body} className={inputClass} />
        <span className="mt-1 block text-xs text-slate-500">{t.fieldBodyHint}</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-teal-700 px-5 py-2.5 font-medium text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? "…" : t.save}
        </button>
        {state.saved && !pending && <span className="text-sm text-teal-800">{t.saved}</span>}
      </div>
      {state.error && <Notice kind="error">{t[state.error]}</Notice>}
    </form>
  );
}
