"use client";

import { useActionState } from "react";
import { fill, type Messages } from "@/i18n/messages";
import { Notice } from "@/components/forms";
import { inviteTrainer, type InviteState } from "./actions";

export function InviteForm({ t }: { t: Messages }) {
  const [state, action, pending] = useActionState(inviteTrainer, {} as InviteState);
  return (
    <form action={action} className="space-y-3">
      {state.error && <Notice kind="error">{t[state.error]}</Notice>}
      {state.invited && <Notice kind="success">{fill(t.adminInvited, { email: state.invited })}</Notice>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name="email"
          type="email"
          required
          dir="ltr"
          placeholder="trainer@example.com"
          aria-label={t.fieldEmail}
          className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-lg bg-teal-700 px-5 py-2.5 font-medium text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {t.adminInviteButton}
        </button>
      </div>
    </form>
  );
}
