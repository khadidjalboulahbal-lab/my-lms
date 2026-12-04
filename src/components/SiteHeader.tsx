import Link from "next/link";
import { logOut } from "@/app/auth/actions";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import type { Language, Messages } from "@/i18n/messages";
import type { Profile } from "@/lib/auth";

export function SiteHeader({
  t,
  lang,
  profile,
}: {
  t: Messages;
  lang: Language;
  profile: Profile | null;
}) {
  const link = "rounded-md px-2.5 py-1.5 text-sm text-slate-700 hover:bg-slate-100";
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3">
        <Link href="/" className="text-lg font-semibold text-teal-800">
          {t.siteName}
        </Link>
        <nav className="flex flex-wrap items-center gap-1">
          {profile ? (
            <>
              <Link href="/dashboard" className={link}>
                {t.navDashboard}
              </Link>
              {(profile.role === "trainer" || profile.role === "admin") && (
                <Link href="/trainings" className={link}>
                  {t.navTrainings}
                </Link>
              )}
              {profile.role === "admin" && (
                <Link href="/admin" className={link}>
                  {t.navAdmin}
                </Link>
              )}
              <form action={logOut}>
                <button type="submit" className={link}>
                  {t.navLogout}
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className={link}>
                {t.navLogin}
              </Link>
              <Link
                href="/signup"
                className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
              >
                {t.navSignup}
              </Link>
            </>
          )}
          <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:inline-block" />
          <LanguageSwitcher current={lang} label={t.language} />
        </nav>
      </div>
    </header>
  );
}
