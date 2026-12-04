// The list of modules and lessons in the training editor, with buttons to
// add, rename, reorder and delete. Each button is a tiny form, so it works
// even on slow phones.
import Link from "next/link";
import {
  addLesson,
  addModule,
  deleteLesson,
  deleteModule,
  moveLesson,
  moveModule,
  renameModule,
} from "@/app/trainings/actions";
import type { Messages } from "@/i18n/messages";
import { ConfirmButton } from "./ConfirmButton";
import { inputClass, primaryButton, smallButton } from "./styles";

export type OutlineModule = {
  id: string;
  title: string;
  lessons: { id: string; title: string }[];
};

function Hidden({ values }: { values: Record<string, string> }) {
  return (
    <>
      {Object.entries(values).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
    </>
  );
}

function MoveButtons({
  action,
  id,
  trainingId,
  first,
  last,
  t,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  trainingId: string;
  first: boolean;
  last: boolean;
  t: Messages;
}) {
  return (
    <>
      <form action={action}>
        <Hidden values={{ id, training_id: trainingId, direction: "up" }} />
        <button type="submit" disabled={first} aria-label={t.moveUp} title={t.moveUp} className={smallButton}>
          ↑
        </button>
      </form>
      <form action={action}>
        <Hidden values={{ id, training_id: trainingId, direction: "down" }} />
        <button type="submit" disabled={last} aria-label={t.moveDown} title={t.moveDown} className={smallButton}>
          ↓
        </button>
      </form>
    </>
  );
}

export function Outline({ t, trainingId, modules }: { t: Messages; trainingId: string; modules: OutlineModule[] }) {
  return (
    <div className="space-y-4">
      {modules.length === 0 && <p className="text-slate-600">{t.outlineEmpty}</p>}

      {modules.map((m, mi) => (
        <section key={m.id} className="rounded-xl border border-slate-200 bg-slate-50/60">
          <header className="flex flex-col gap-2 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-semibold" dir="auto">
              <span className="text-slate-400">{mi + 1}. </span>
              {m.title}
            </h3>
            <div className="flex items-center gap-1">
              <MoveButtons action={moveModule} id={m.id} trainingId={trainingId} first={mi === 0} last={mi === modules.length - 1} t={t} />
              <form action={deleteModule}>
                <Hidden values={{ id: m.id, training_id: trainingId }} />
                <ConfirmButton message={t.confirmDeleteModule} label={t.delete} className={`${smallButton} hover:text-red-700`}>
                  ✕
                </ConfirmButton>
              </form>
            </div>
          </header>

          <div className="space-y-3 px-4 py-3">
            <details className="text-sm">
              <summary className="cursor-pointer text-slate-500">{t.rename}</summary>
              <form action={renameModule} className="mt-2 flex gap-2">
                <Hidden values={{ id: m.id, training_id: trainingId }} />
                <input name="title" required dir="auto" defaultValue={m.title} aria-label={t.fieldTitle} className={`${inputClass} mt-0`} />
                <button type="submit" className={`${primaryButton} shrink-0`}>
                  {t.save}
                </button>
              </form>
            </details>

            {m.lessons.length === 0 ? (
              <p className="text-sm text-slate-500">{t.noLessons}</p>
            ) : (
              <ol className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                {m.lessons.map((l, li) => (
                  <li key={l.id} className="flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                      href={`/trainings/${trainingId}/lessons/${l.id}`}
                      className="min-w-0 flex-1 font-medium text-teal-900 hover:underline"
                      dir="auto"
                    >
                      <span className="text-slate-400">
                        {mi + 1}.{li + 1}{" "}
                      </span>
                      {l.title}
                    </Link>
                    <div className="flex items-center gap-1">
                      <Link href={`/trainings/${trainingId}/lessons/${l.id}`} className={smallButton}>
                        {t.edit}
                      </Link>
                      <MoveButtons action={moveLesson} id={l.id} trainingId={trainingId} first={li === 0} last={li === m.lessons.length - 1} t={t} />
                      <form action={deleteLesson}>
                        <Hidden values={{ id: l.id, training_id: trainingId }} />
                        <ConfirmButton message={t.confirmDeleteLesson} label={t.delete} className={`${smallButton} hover:text-red-700`}>
                          ✕
                        </ConfirmButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            <form action={addLesson} className="flex gap-2">
              <Hidden values={{ module_id: m.id, training_id: trainingId }} />
              <input name="title" required dir="auto" placeholder={t.newLessonPlaceholder} aria-label={t.newLessonPlaceholder} className={`${inputClass} mt-0`} />
              <button type="submit" className={`${smallButton} shrink-0 px-3`}>
                ＋ {t.addLesson}
              </button>
            </form>
          </div>
        </section>
      ))}

      <form action={addModule} className="flex gap-2">
        <input type="hidden" name="training_id" value={trainingId} />
        <input name="title" required dir="auto" placeholder={t.newModulePlaceholder} aria-label={t.newModulePlaceholder} className={`${inputClass} mt-0`} />
        <button type="submit" className={`${primaryButton} shrink-0`}>
          ＋ {t.addModule}
        </button>
      </form>
    </div>
  );
}
