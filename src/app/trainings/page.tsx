import Link from "next/link";
import { card, inputClass, primaryButton } from "@/components/builder/styles";
import { fill, type Messages } from "@/i18n/messages";
import { getMessages } from "@/i18n/server";
import { requireTrainer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createTraining } from "./actions";

export const instant = false;

export type TrainingSummary = {
  id: string;
  title: string;
  trainerName: string | null;
  modules: number;
  lessons: number;
};

export default async function TrainingsPage() {
  const me = await requireTrainer();
  const { t } = await getMessages();
  const supabase = await createClient();

  let query = supabase
    .from("trainings")
    .select("id, title, trainer_id, profiles(full_name), modules(id, lessons(id))")
    .order("created_at", { ascending: false });
  // Trainers see their own; the admin sees everyone's.
  if (me.role !== "admin") query = query.eq("trainer_id", me.id);
  const { data } = await query;

  const trainings: TrainingSummary[] = (data ?? []).map((tr) => {
    const modules = (tr.modules ?? []) as { lessons: unknown[] | null }[];
    const trainer = tr.profiles as unknown as { full_name: string } | null;
    return {
      id: tr.id,
      title: tr.title,
      trainerName: me.role === "admin" && tr.trainer_id !== me.id ? trainer?.full_name ?? null : null,
      modules: modules.length,
      lessons: modules.reduce((n, m) => n + (m.lessons?.length ?? 0), 0),
    };
  });

  return <TrainingsView t={t} trainings={trainings} />;
}

export function TrainingsView({ t, trainings }: { t: Messages; trainings: TrainingSummary[] }) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-5 py-10">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.trainingsTitle}</h1>

      {trainings.length === 0 ? (
        <p className="text-slate-600">{t.trainingsEmpty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {trainings.map((tr) => (
            <li key={tr.id}>
              <Link href={`/trainings/${tr.id}`} className={`${card} block transition-colors hover:border-teal-600`}>
                <h2 className="font-semibold text-teal-900" dir="auto">{tr.title}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {fill(t.trainingsModulesCount, { n: String(tr.modules), l: String(tr.lessons) })}
                </p>
                {tr.trainerName && (
                  <p className="mt-1 text-xs text-slate-500">{fill(t.trainingsBy, { name: tr.trainerName })}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className={card}>
        <h2 className="mb-3 font-semibold">{t.trainingsNewTitle}</h2>
        <form action={createTraining} className="flex flex-col gap-2 sm:flex-row">
          <input
            name="title"
            required
            dir="auto"
            placeholder={t.trainingsNewPlaceholder}
            aria-label={t.fieldTitle}
            className={`${inputClass} mt-0`}
          />
          <button type="submit" className={`${primaryButton} shrink-0`}>
            {t.trainingsCreate}
          </button>
        </form>
      </section>
    </div>
  );
}
