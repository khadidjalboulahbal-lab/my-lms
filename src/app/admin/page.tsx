import { getMessages } from "@/i18n/server";
import { requireAdmin, type Role } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cancelInvitation, changeRole } from "./actions";
import { InviteForm } from "./InviteForm";

export const instant = false;

const roles: Role[] = ["admin", "trainer", "participant", "student"];

export default async function AdminPage() {
  const me = await requireAdmin();
  const { t, lang } = await getMessages();
  const supabase = await createClient();

  const [{ data: people }, { data: invitations }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, role, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("trainer_invitations")
      .select("id, email, accepted_at, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const dateFormat = new Intl.DateTimeFormat(lang === "ar" ? "ar-DZ" : lang, { dateStyle: "medium" });
  const section = "rounded-xl border border-slate-200 bg-white p-5 sm:p-6";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-5 py-10">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.adminTitle}</h1>

      <section className={section}>
        <h2 className="text-lg font-semibold">{t.adminInviteTitle}</h2>
        <p className="mb-4 mt-1 text-sm text-slate-600">{t.adminInviteText}</p>
        <InviteForm t={t} />

        {invitations && invitations.length > 0 && (
          <>
            <h3 className="mt-6 text-sm font-semibold text-slate-700">{t.adminInvitationsTitle}</h3>
            <ul className="mt-2 divide-y divide-slate-100">
              {invitations.map((inv) => (
                <li key={inv.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <span dir="ltr" className="font-medium">{inv.email}</span>
                  <span className="flex items-center gap-3 text-sm">
                    {inv.accepted_at ? (
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-teal-900">{t.adminInviteAccepted}</span>
                    ) : (
                      <>
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-900">{t.adminInvitePending}</span>
                        <form action={cancelInvitation}>
                          <input type="hidden" name="id" value={inv.id} />
                          <button type="submit" className="text-slate-500 underline hover:text-red-700">
                            {t.adminCancel}
                          </button>
                        </form>
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={section}>
        <h2 className="text-lg font-semibold">{t.adminPeopleTitle}</h2>
        {!people || people.length === 0 ? (
          <p className="mt-3 text-slate-600">{t.adminNone}</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {people.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium">{p.full_name || "—"}</p>
                  <p dir="ltr" className="truncate text-sm text-slate-500 rtl:text-right">{p.email}</p>
                  <p className="text-xs text-slate-400">
                    {t.adminColJoined}: {dateFormat.format(new Date(p.created_at))}
                  </p>
                </div>
                <form action={changeRole} className="flex items-center gap-2">
                  <input type="hidden" name="user_id" value={p.id} />
                  <select
                    name="role"
                    defaultValue={p.role}
                    disabled={p.id === me.id}
                    aria-label={t.adminColRole}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm disabled:bg-slate-50"
                  >
                    {roles.map((r) => (
                      <option key={r} value={r}>
                        {t[`role_${r}`]}
                      </option>
                    ))}
                  </select>
                  {p.id !== me.id && (
                    <button type="submit" className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">
                      {t.adminSave}
                    </button>
                  )}
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
