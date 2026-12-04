import Link from "next/link";
import { fill } from "@/i18n/messages";
import { getMessages } from "@/i18n/server";
import { requireProfile } from "@/lib/auth";

export const instant = false;

export default async function DashboardPage() {
  const profile = await requireProfile();
  const { t } = await getMessages();
  const roleName = t[`role_${profile.role}`];
  const name = profile.full_name || profile.email;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10">
      <h1 className="text-2xl font-bold sm:text-3xl">{fill(t.dashboardHello, { name })}</h1>
      <p className="mt-2">
        <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-900">
          {fill(t.dashboardRole, { role: roleName })}
        </span>
      </p>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-slate-700">
        {profile.role === "participant" && <p>{t.dashboardParticipantText}</p>}
        {profile.role === "trainer" && (
          <p>
            {t.dashboardTrainerText}{" "}
            <Link href="/trainings" className="font-medium text-teal-800 underline">
              {t.navTrainings}
            </Link>
          </p>
        )}
        {profile.role === "admin" && (
          <p>
            {t.dashboardAdminText}{" "}
            <Link href="/admin" className="font-medium text-teal-800 underline">
              {t.navAdmin}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
