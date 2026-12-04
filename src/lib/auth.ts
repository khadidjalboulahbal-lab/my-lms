// Who is logged in, and what are they allowed to open?
import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type Role = "admin" | "trainer" | "participant" | "student";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  language: string;
};

// The logged-in person's profile, or null if nobody is logged in.
export async function getProfile(): Promise<Profile | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, language")
    .eq("id", userId)
    .single();
  return (profile as Profile | null) ?? null;
}

// For pages that need a login: sends visitors to the login page.
export async function requireProfile(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  return profile;
}

// For admin-only pages. The database also blocks non-admins on its own.
export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile();
  if (profile.role !== "admin") redirect("/dashboard");
  return profile;
}

// For trainer pages: trainers and the admin.
export async function requireTrainer(): Promise<Profile> {
  const profile = await requireProfile();
  if (profile.role !== "trainer" && profile.role !== "admin") redirect("/dashboard");
  return profile;
}
