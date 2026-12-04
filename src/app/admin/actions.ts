"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Messages } from "@/i18n/messages";

export type InviteState = { error?: keyof Messages; invited?: string };

// The database checks that the caller is the admin; these just pass the request on.

export async function inviteTrainer(_prev: InviteState, formData: FormData): Promise<InviteState> {
  const email = (formData.get("email")?.toString() ?? "").trim().toLowerCase();
  if (!email) return { error: "errMissingFields" };

  const supabase = await createClient();
  const { error } = await supabase.from("trainer_invitations").insert({ email });
  if (error) {
    return { error: error.code === "23505" ? "adminAlreadyInvited" : "errGeneric" };
  }
  revalidatePath("/admin");
  return { invited: email };
}

export async function cancelInvitation(formData: FormData) {
  const id = formData.get("id")?.toString();
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("trainer_invitations").delete().eq("id", id);
  revalidatePath("/admin");
}

export async function changeRole(formData: FormData) {
  const target = formData.get("user_id")?.toString();
  const role = formData.get("role")?.toString();
  if (!target || !role) return;
  const supabase = await createClient();
  await supabase.rpc("set_user_role", { target, new_role: role });
  revalidatePath("/admin");
}
