export const instant = false;

import Link from "next/link";
import { getMessages } from "@/i18n/server";
import { getProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function Home() {
  const { t } = await getMessages();
  const profile = await getProfile();

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:py-20">
      <h1 className="max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">{t.tagline}</h1>
      <p className="mt-5 max-w-xl text-lg text-slate-600">{t.homeIntro}</p>

      <Link
        href={profile ? "/dashboard" : "/signup"}
        className="mt-8 inline-block rounded-lg bg-teal-700 px-5 py-3 font-medium text-white hover:bg-teal-800"
      >
        {profile ? t.navDashboard : t.getStarted}
      </Link>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold">{t.forParticipantsTitle}</h2>
          <p className="mt-2 text-slate-600">{t.forParticipantsText}</p>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold">{t.forTrainersTitle}</h2>
          <p className="mt-2 text-slate-600">{t.forTrainersText}</p>
        </section>
      </div>

      {!isSupabaseConfigured && (
        <p className="mt-10 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t.setupMissing}
        </p>
      )}
    </div>
  );
}
