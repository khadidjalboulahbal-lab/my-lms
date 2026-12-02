import { setLanguage } from "@/i18n/actions";
import { languageNames, languages, type Language } from "@/i18n/messages";

export function LanguageSwitcher({ current, label }: { current: Language; label: string }) {
  return (
    <form action={setLanguage} className="flex items-center gap-1" aria-label={label}>
      {languages.map((lang) => (
        <button
          key={lang}
          type="submit"
          name="lang"
          value={lang}
          aria-pressed={lang === current}
          className={`rounded-md px-2.5 py-1 text-sm transition-colors ${
            lang === current
              ? "bg-teal-700 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {languageNames[lang]}
        </button>
      ))}
    </form>
  );
}
