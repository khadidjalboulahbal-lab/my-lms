// Works out which language the visitor chose (saved in a cookie) on the server.
import { cookies } from "next/headers";
import { defaultLanguage, direction, isLanguage, messages, type Language } from "./messages";

export const LANGUAGE_COOKIE = "lang";

export async function getLanguage(): Promise<Language> {
  const value = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  return isLanguage(value) ? value : defaultLanguage;
}

export async function getMessages() {
  const lang = await getLanguage();
  return { lang, dir: direction[lang], t: messages[lang] };
}
