import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/builder/ConfirmButton";
import { Outline, type OutlineModule } from "@/components/builder/Outline";
import { card } from "@/components/builder/styles";
import { TrainingDetailsForm } from "@/components/builder/TrainingDetailsForm";
import type { Messages } from "@/i18n/messages";
import { getMessages } from "@/i18n/server";
import { requireTrainer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteTraining } from "../actions";

export const instant = false;

type TrainingRow = {
  id: string;
  title: string;
  description: string;
  hours: number | null;
  cert_min_attendance: number;
  cert_require_all_tasks: boolean;
  cert_min_quiz_percent: number | null;
};

export default async function TrainingEditorPage({ params }: PageProps<"/trainings/[trainingId]">) {
  const me = await requireTrainer();
  const { trainingId } = await params;
  const { t } = await getMessages();
  const supabase = await createClient();

  const { data: training } = await supabase
    .from("trainings")
    .select(
      "id, title, description, hours, trainer_id, cert_min_attendance, cert_require_all_tasks, cert_min_quiz_percent, " +
        "modules(id, title, position, created_at, lessons(id, title, position, created_at))",
    )
    .eq("id", trainingId)
    .maybeSingle();

  // Not found, or not theirs to edit (participants can read trainings they're in, but not edit).
  const row = training as unknown as (TrainingRow & { trainer_id: string; modules: RawModule[] }) | null;
  if (!row || (row.trainer_id !== me.id && me.role !== "admin")) notFound();

  return <TrainingEditorView t={t} training={row} modules={sortOutline(row.modules)} />;
}

type RawModule = {
  id: string;
  title: string;
  position: number;
  created_at: string;
  lessons: { id: string; title: string; position: number; created_at: string }[] | null;
};

const byPosition = (a: { position: number; created_at: string }, b: { position: number; created_at: string }) =>
  a.position - b.position || a.created_at.localeCompare(b.created_at);

function sortOutline(modules: RawModule[] | null): OutlineModule[] {
  return [...(modules ?? [])].sort(byPosition).map((m) => ({
    id: m.id,
    title: m.title,
    lessons: [...(m.lessons ?? [])].sort(byPosition).map((l) => ({ id: l.id, title: l.title })),
  }));
}

export function TrainingEditorView({
  t,
  training,
  modules,
}: {
  t: Messages;
  training: TrainingRow;
  modules: OutlineModule[];
}) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-5 py-10">
      <div>
        <Link href="/trainings" className="text-sm text-teal-800 underline">
          <span className="inline-block rtl:rotate-180">←</span> {t.editBack}
        </Link>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl" dir="auto">{training.title}</h1>
      </div>

      <section className={card}>
        <h2 className="mb-4 text-lg font-semibold">{t.outlineTitle}</h2>
        <Outline t={t} trainingId={training.id} modules={modules} />
      </section>

      <section className={card}>
        <h2 className="mb-4 text-lg font-semibold">{t.editDetails}</h2>
        <TrainingDetailsForm t={t} training={training} />
      </section>

      <form action={deleteTraining} className="text-end">
        <input type="hidden" name="id" value={training.id} />
        <ConfirmButton
          message={t.confirmDeleteTraining}
          className="rounded-lg px-3 py-2 text-sm text-red-700 underline hover:bg-red-50"
        >
          {t.deleteTraining}
        </ConfirmButton>
      </form>
    </div>
  );
}
