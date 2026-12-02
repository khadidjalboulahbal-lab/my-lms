export const instant = false;

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getMessages } from "@/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function Home() {
  const { lang, t } = await getMessages();

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span className="text-lg font-semibold text-teal-800">{t.siteName}</span>
          <LanguageSwitcher current={lang} label={t.language} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12 sm:py-20">
        <h1 className="max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">{t.tagline}</h1>
        <p className="mt-5 max-w-xl text-lg text-slate-600">{t.homeIntro}</p>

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

        <p className="mt-10 text-sm font-medium text-teal-800">{t.comingSoon}</p>
        {!isSupabaseConfigured && (
          <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {t.setupMissing}
          </p>
        )}
      </main>
    </>
  );
}
