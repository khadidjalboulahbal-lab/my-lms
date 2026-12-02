"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { isLanguage } from "./messages";
import { LANGUAGE_COOKIE } from "./server";

export async function setLanguage(formData: FormData) {
  const lang = formData.get("lang")?.toString();
  if (!isLanguage(lang)) return;
  (await cookies()).set(LANGUAGE_COOKIE, lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
