"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLanguage } from "@/i18n/server";
import type { Messages } from "@/i18n/messages";

export type FormState = {
  error?: keyof Messages;
  done?: boolean;
  email?: string;
};

// Turns Supabase's error codes into one of our translated messages.
function errorKey(code: string | undefined): keyof Messages {
  switch (code) {
    case "invalid_credentials":
      return "errInvalidLogin";
    case "email_not_confirmed":
      return "errEmailNotConfirmed";
    case "weak_password":
      return "errWeakPassword";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "errRateLimit";
    case "otp_expired":
    case "flow_state_expired":
    case "flow_state_not_found":
      return "errLinkExpired";
    default:
      return "errGeneric";
  }
}

// The site's own address (works on the live site, preview links and your computer).
async function siteOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

function text(formData: FormData, name: string) {
  return (formData.get(name)?.toString() ?? "").trim();
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const fullName = text(formData, "full_name");
  const email = text(formData, "email");
  const password = formData.get("password")?.toString() ?? "";
  if (!fullName || !email || !password) return { error: "errMissingFields" };
  if (password.length < 8) return { error: "errWeakPassword" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, language: await getLanguage() },
      emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=/dashboard`,
    },
  });
  if (error) return { error: errorKey(error.code) };
  return { done: true, email };
}

export async function logIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email");
  const password = formData.get("password")?.toString() ?? "";
  if (!email || !password) return { error: "errMissingFields" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: errorKey(error.code) };
  redirect("/dashboard");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email");
  if (!email) return { error: "errMissingFields" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/confirm?next=/reset-password`,
  });
  // For privacy we say the same thing whether or not the email has an account.
  if (error && errorKey(error.code) === "errRateLimit") return { error: "errRateLimit" };
  return { done: true, email };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = formData.get("password")?.toString() ?? "";
  if (password.length < 8) return { error: "errWeakPassword" };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: errorKey(error.code) };
  return { done: true };
}
