"use client";

import { useActionState } from "react";
import { updateTraining, type SaveState } from "@/app/trainings/actions";
import { Notice } from "@/components/forms";
import type { Messages } from "@/i18n/messages";
import { inputClass, labelClass } from "./styles";

type Training = {
  id: string;
  title: string;
  description: string;
  hours: number | null;
  cert_min_attendance: number;
  cert_require_all_tasks: boolean;
  cert_min_quiz_percent: number | null;
};


export function TrainingDetailsForm({ t, training }: { t: Messages; training: Training }) {
  const [state, action, pending] = useActionState(updateTraining, {} as SaveState);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={training.id} />
      <label className="block">
        <span className={labelClass}>{t.fieldTitle}</span>
        <input name="title" required dir="auto" defaultValue={training.title} className={inputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>{t.fieldDescription}</span>
        <textarea name="description" rows={3} dir="auto" defaultValue={training.description} className={inputClass} />
      </label>
      <label className="block sm:w-48">
        <span className={labelClass}>{t.fieldHours}</span>
        <input
          name="hours"
          inputMode="decimal"
          defaultValue={training.hours ?? ""}
          className={inputClass}
        />
      </label>

      <fieldset className="rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">{t.certRule}</legend>
        <div className="space-y-3">
          <label className="block sm:w-72">
            <span className={labelClass}>{t.certMinAttendance}</span>
            <input
              name="cert_min_attendance"
              type="number"
              min={0}
              max={100}
              defaultValue={training.cert_min_attendance}
              className={inputClass}
            />
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="cert_require_all_tasks"
              defaultChecked={training.cert_require_all_tasks}
              className="h-4 w-4 accent-teal-700"
            />
            <span className="text-sm">{t.certAllTasks}</span>
          </label>
          <label className="block sm:w-72">
            <span className={labelClass}>{t.certMinQuiz}</span>
            <input
              name="cert_min_quiz_percent"
              type="number"
              min={0}
              max={100}
              defaultValue={training.cert_min_quiz_percent ?? ""}
              className={inputClass}
            />
          </label>
        </div>
      </fieldset>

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
