// Every piece of text the site shows lives here, in all three languages.
// To change a sentence, change it here. To add a sentence, add it to all three.

export const languages = ["en", "fr", "ar"] as const;
export type Language = (typeof languages)[number];
export const defaultLanguage: Language = "en";

export const languageNames: Record<Language, string> = {
  en: "English",
  fr: "Français",
  ar: "العربية",
};

// Arabic is written right to left.
export const direction: Record<Language, "ltr" | "rtl"> = {
  en: "ltr",
  fr: "ltr",
  ar: "rtl",
};

const en = {
  siteName: "[Platform name]",
  tagline: "Professional training for teachers, by teachers.",
  homeIntro:
    "Join a training, attend live sessions, hand in your tasks and earn a certificate.",
  forParticipantsTitle: "For teachers in training",
  forParticipantsText:
    "Follow your training step by step, see upcoming sessions and get feedback on your work.",
  forTrainersTitle: "For trainers",
  forTrainersText:
    "Build trainings, run groups with set dates, take attendance and review tasks in one place.",
  comingSoon: "Sign-up opens soon.",
  setupMissing:
    "Setup note: the Supabase keys are not added yet, so logins are switched off.",
  language: "Language",
};

export type Messages = typeof en;

const fr: Messages = {
  siteName: "[Nom de la plateforme]",
  tagline: "Des formations professionnelles pour les enseignants, par des enseignants.",
  homeIntro:
    "Rejoignez une formation, assistez aux séances en direct, rendez vos travaux et obtenez un certificat.",
  forParticipantsTitle: "Pour les enseignants en formation",
  forParticipantsText:
    "Suivez votre formation étape par étape, consultez les prochaines séances et recevez des retours sur votre travail.",
  forTrainersTitle: "Pour les formateurs",
  forTrainersText:
    "Créez des formations, animez des groupes à dates fixes, notez les présences et corrigez les travaux au même endroit.",
  comingSoon: "Les inscriptions ouvrent bientôt.",
  setupMissing:
    "Note de configuration : les clés Supabase ne sont pas encore ajoutées, la connexion est donc désactivée.",
  language: "Langue",
};

const ar: Messages = {
  siteName: "[اسم المنصة]",
  tagline: "تكوين مهني للأساتذة، يقدّمه أساتذة.",
  homeIntro:
    "انضمّ إلى تكوين، واحضر الحصص المباشرة، وسلّم أعمالك، واحصل على شهادة.",
  forParticipantsTitle: "للأساتذة المتكوّنين",
  forParticipantsText:
    "تابِع تكوينك خطوة بخطوة، واطّلع على الحصص القادمة، واحصل على ملاحظات حول عملك.",
  forTrainersTitle: "للمكوّنين",
  forTrainersText:
    "أنشئ تكوينات، وأدِر أفواجًا بتواريخ محدّدة، وسجّل الحضور، وراجع الأعمال في مكان واحد.",
  comingSoon: "التسجيل يُفتح قريبًا.",
  setupMissing:
    "ملاحظة إعداد: مفاتيح Supabase لم تُضف بعد، لذلك تسجيل الدخول متوقف.",
  language: "اللغة",
};

export const messages: Record<Language, Messages> = { en, fr, ar };

export function isLanguage(value: string | undefined): value is Language {
  return languages.includes(value as Language);
}
