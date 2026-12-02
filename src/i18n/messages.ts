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
  siteName: "Mentora",
  tagline: "Professional training for teachers, by teachers.",
  homeIntro:
    "Join a training, attend live sessions, hand in your tasks and earn a certificate.",
  forParticipantsTitle: "For teachers in training",
  forParticipantsText:
    "Follow your training step by step, see upcoming sessions and get feedback on your work.",
  forTrainersTitle: "For trainers",
  forTrainersText:
    "Build trainings, run groups with set dates, take attendance and review tasks in one place.",
  setupMissing:
    "Setup note: the Supabase keys are not added yet, so logins are switched off.",
  language: "Language",

  // Header and navigation
  navLogin: "Log in",
  navSignup: "Sign up",
  navLogout: "Log out",
  navDashboard: "My space",
  navAdmin: "Admin",
  getStarted: "Create your free account",

  // Form fields
  fieldFullName: "Full name",
  fieldEmail: "Email",
  fieldPassword: "Password",
  fieldNewPassword: "New password",
  passwordHint: "At least 8 characters.",

  // Sign up
  signupTitle: "Create your account",
  signupButton: "Create account",
  signupHaveAccount: "Already have an account?",
  signupCheckEmailTitle: "Check your email",
  signupCheckEmailText:
    "We sent a link to {email}. Open it to confirm your account, then log in. It can take a few minutes; check your spam folder too.",

  // Log in
  loginTitle: "Log in",
  loginButton: "Log in",
  loginNoAccount: "New to Mentora?",
  loginForgot: "Forgot your password?",

  // Password reset
  forgotTitle: "Reset your password",
  forgotText: "Enter your email and we'll send you a link to choose a new password.",
  forgotButton: "Send reset link",
  forgotSentText:
    "If an account uses {email}, a reset link is on its way. Check your spam folder too.",
  resetTitle: "Choose a new password",
  resetButton: "Save new password",
  resetDone: "Your password has been changed.",
  backToLogin: "Back to log in",

  // Errors
  errInvalidLogin: "Wrong email or password.",
  errEmailNotConfirmed: "Please confirm your email first. Look for our message in your inbox.",
  errWeakPassword: "This password is too weak. Use at least 8 characters.",
  errRateLimit: "Too many emails were sent just now. Please wait a few minutes and try again.",
  errLinkExpired: "This link has expired or was already used. Please ask for a new one.",
  errGeneric: "Something went wrong. Please try again.",
  errMissingFields: "Please fill in every field.",

  // Dashboard
  dashboardHello: "Hello, {name}",
  dashboardRole: "Your role: {role}",
  dashboardParticipantText:
    "Your trainings will appear here once you join a group. Your trainer will give you a join code.",
  dashboardTrainerText:
    "Soon you'll build your trainings and run your groups from here.",
  dashboardAdminText:
    "You can invite trainers and manage roles in the Admin area.",

  // Roles
  role_admin: "Admin",
  role_trainer: "Trainer",
  role_participant: "Participant",
  role_student: "Student",

  // Admin
  adminTitle: "Admin",
  adminInviteTitle: "Invite a trainer",
  adminInviteText:
    "Enter the trainer's email. If they already have an account they become a trainer now; if not, they become a trainer as soon as they sign up with this email.",
  adminInviteButton: "Invite",
  adminInvited: "{email} is invited.",
  adminAlreadyInvited: "This email is already invited.",
  adminInvitationsTitle: "Invitations",
  adminInvitePending: "Waiting for sign-up",
  adminInviteAccepted: "Accepted",
  adminCancel: "Cancel",
  adminPeopleTitle: "People",
  adminColName: "Name",
  adminColEmail: "Email",
  adminColRole: "Role",
  adminColJoined: "Joined",
  adminSave: "Save",
  adminRoleSaved: "Role updated.",
  adminNone: "Nobody yet.",
  adminOnly: "Only the admin can open this page.",
};

export type Messages = typeof en;

const fr: Messages = {
  siteName: "Mentora",
  tagline: "Des formations professionnelles pour les enseignants, par des enseignants.",
  homeIntro:
    "Rejoignez une formation, assistez aux séances en direct, rendez vos travaux et obtenez un certificat.",
  forParticipantsTitle: "Pour les enseignants en formation",
  forParticipantsText:
    "Suivez votre formation étape par étape, consultez les prochaines séances et recevez des retours sur votre travail.",
  forTrainersTitle: "Pour les formateurs",
  forTrainersText:
    "Créez des formations, animez des groupes à dates fixes, notez les présences et corrigez les travaux au même endroit.",
  setupMissing:
    "Note de configuration : les clés Supabase ne sont pas encore ajoutées, la connexion est donc désactivée.",
  language: "Langue",

  navLogin: "Se connecter",
  navSignup: "S'inscrire",
  navLogout: "Se déconnecter",
  navDashboard: "Mon espace",
  navAdmin: "Admin",
  getStarted: "Créer un compte gratuit",

  fieldFullName: "Nom complet",
  fieldEmail: "E-mail",
  fieldPassword: "Mot de passe",
  fieldNewPassword: "Nouveau mot de passe",
  passwordHint: "Au moins 8 caractères.",

  signupTitle: "Créer votre compte",
  signupButton: "Créer le compte",
  signupHaveAccount: "Vous avez déjà un compte ?",
  signupCheckEmailTitle: "Vérifiez votre e-mail",
  signupCheckEmailText:
    "Nous avons envoyé un lien à {email}. Ouvrez-le pour confirmer votre compte, puis connectez-vous. Cela peut prendre quelques minutes ; pensez à vérifier vos spams.",

  loginTitle: "Se connecter",
  loginButton: "Se connecter",
  loginNoAccount: "Nouveau sur Mentora ?",
  loginForgot: "Mot de passe oublié ?",

  forgotTitle: "Réinitialiser le mot de passe",
  forgotText: "Saisissez votre e-mail et nous vous enverrons un lien pour choisir un nouveau mot de passe.",
  forgotButton: "Envoyer le lien",
  forgotSentText:
    "Si un compte utilise {email}, un lien de réinitialisation arrive. Pensez à vérifier vos spams.",
  resetTitle: "Choisir un nouveau mot de passe",
  resetButton: "Enregistrer",
  resetDone: "Votre mot de passe a été modifié.",
  backToLogin: "Retour à la connexion",

  errInvalidLogin: "E-mail ou mot de passe incorrect.",
  errEmailNotConfirmed: "Veuillez d'abord confirmer votre e-mail. Cherchez notre message dans votre boîte de réception.",
  errWeakPassword: "Ce mot de passe est trop faible. Utilisez au moins 8 caractères.",
  errRateLimit: "Trop d'e-mails ont été envoyés. Patientez quelques minutes puis réessayez.",
  errLinkExpired: "Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.",
  errGeneric: "Une erreur s'est produite. Veuillez réessayer.",
  errMissingFields: "Veuillez remplir tous les champs.",

  dashboardHello: "Bonjour, {name}",
  dashboardRole: "Votre rôle : {role}",
  dashboardParticipantText:
    "Vos formations apparaîtront ici dès que vous rejoindrez un groupe. Votre formateur vous donnera un code.",
  dashboardTrainerText:
    "Bientôt, vous créerez vos formations et animerez vos groupes depuis cet espace.",
  dashboardAdminText:
    "Vous pouvez inviter des formateurs et gérer les rôles dans l'espace Admin.",

  role_admin: "Admin",
  role_trainer: "Formateur",
  role_participant: "Participant",
  role_student: "Élève",

  adminTitle: "Admin",
  adminInviteTitle: "Inviter un formateur",
  adminInviteText:
    "Saisissez l'e-mail du formateur. S'il a déjà un compte, il devient formateur tout de suite ; sinon, dès qu'il s'inscrit avec cet e-mail.",
  adminInviteButton: "Inviter",
  adminInvited: "{email} est invité.",
  adminAlreadyInvited: "Cet e-mail est déjà invité.",
  adminInvitationsTitle: "Invitations",
  adminInvitePending: "En attente d'inscription",
  adminInviteAccepted: "Acceptée",
  adminCancel: "Annuler",
  adminPeopleTitle: "Utilisateurs",
  adminColName: "Nom",
  adminColEmail: "E-mail",
  adminColRole: "Rôle",
  adminColJoined: "Inscrit le",
  adminSave: "Enregistrer",
  adminRoleSaved: "Rôle mis à jour.",
  adminNone: "Personne pour l'instant.",
  adminOnly: "Seul l'administrateur peut ouvrir cette page.",
};

const ar: Messages = {
  siteName: "Mentora",
  tagline: "تكوين مهني للأساتذة، يقدّمه أساتذة.",
  homeIntro:
    "انضمّ إلى تكوين، واحضر الحصص المباشرة، وسلّم أعمالك، واحصل على شهادة.",
  forParticipantsTitle: "للأساتذة المتكوّنين",
  forParticipantsText:
    "تابِع تكوينك خطوة بخطوة، واطّلع على الحصص القادمة، واحصل على ملاحظات حول عملك.",
  forTrainersTitle: "للمكوّنين",
  forTrainersText:
    "أنشئ تكوينات، وأدِر أفواجًا بتواريخ محدّدة، وسجّل الحضور، وراجع الأعمال في مكان واحد.",
  setupMissing:
    "ملاحظة إعداد: مفاتيح Supabase لم تُضف بعد، لذلك تسجيل الدخول متوقف.",
  language: "اللغة",

  navLogin: "تسجيل الدخول",
  navSignup: "إنشاء حساب",
  navLogout: "تسجيل الخروج",
  navDashboard: "فضائي",
  navAdmin: "الإدارة",
  getStarted: "أنشئ حسابك مجانًا",

  fieldFullName: "الاسم الكامل",
  fieldEmail: "البريد الإلكتروني",
  fieldPassword: "كلمة المرور",
  fieldNewPassword: "كلمة المرور الجديدة",
  passwordHint: "8 أحرف على الأقل.",

  signupTitle: "أنشئ حسابك",
  signupButton: "إنشاء الحساب",
  signupHaveAccount: "لديك حساب بالفعل؟",
  signupCheckEmailTitle: "تحقّق من بريدك الإلكتروني",
  signupCheckEmailText:
    "أرسلنا رابطًا إلى {email}. افتحه لتأكيد حسابك، ثم سجّل الدخول. قد يستغرق ذلك بضع دقائق؛ تحقّق أيضًا من مجلد الرسائل غير المرغوب فيها.",

  loginTitle: "تسجيل الدخول",
  loginButton: "دخول",
  loginNoAccount: "جديد على Mentora؟",
  loginForgot: "نسيت كلمة المرور؟",

  forgotTitle: "إعادة تعيين كلمة المرور",
  forgotText: "أدخل بريدك الإلكتروني وسنرسل لك رابطًا لاختيار كلمة مرور جديدة.",
  forgotButton: "إرسال الرابط",
  forgotSentText:
    "إذا كان هناك حساب يستخدم {email}، فإن رابط إعادة التعيين في الطريق. تحقّق أيضًا من الرسائل غير المرغوب فيها.",
  resetTitle: "اختر كلمة مرور جديدة",
  resetButton: "حفظ كلمة المرور",
  resetDone: "تم تغيير كلمة المرور.",
  backToLogin: "العودة إلى تسجيل الدخول",

  errInvalidLogin: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  errEmailNotConfirmed: "يرجى تأكيد بريدك الإلكتروني أولًا. ابحث عن رسالتنا في صندوق الوارد.",
  errWeakPassword: "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل.",
  errRateLimit: "أُرسل عدد كبير من الرسائل للتو. انتظر بضع دقائق ثم حاول مجددًا.",
  errLinkExpired: "انتهت صلاحية هذا الرابط أو استُخدم من قبل. اطلب رابطًا جديدًا.",
  errGeneric: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
  errMissingFields: "يرجى ملء جميع الحقول.",

  dashboardHello: "مرحبًا، {name}",
  dashboardRole: "دورك: {role}",
  dashboardParticipantText:
    "ستظهر تكويناتك هنا بمجرد انضمامك إلى فوج. سيعطيك المكوّن رمز الانضمام.",
  dashboardTrainerText:
    "قريبًا ستُنشئ تكويناتك وتدير أفواجك من هنا.",
  dashboardAdminText:
    "يمكنك دعوة المكوّنين وإدارة الأدوار من فضاء الإدارة.",

  role_admin: "مدير",
  role_trainer: "مكوّن",
  role_participant: "متكوّن",
  role_student: "تلميذ",

  adminTitle: "الإدارة",
  adminInviteTitle: "دعوة مكوّن",
  adminInviteText:
    "أدخل البريد الإلكتروني للمكوّن. إذا كان لديه حساب يصبح مكوّنًا فورًا، وإلا فبمجرد تسجيله بهذا البريد.",
  adminInviteButton: "دعوة",
  adminInvited: "تمت دعوة {email}.",
  adminAlreadyInvited: "هذا البريد مدعوّ بالفعل.",
  adminInvitationsTitle: "الدعوات",
  adminInvitePending: "في انتظار التسجيل",
  adminInviteAccepted: "مقبولة",
  adminCancel: "إلغاء",
  adminPeopleTitle: "المستخدمون",
  adminColName: "الاسم",
  adminColEmail: "البريد الإلكتروني",
  adminColRole: "الدور",
  adminColJoined: "تاريخ التسجيل",
  adminSave: "حفظ",
  adminRoleSaved: "تم تحديث الدور.",
  adminNone: "لا أحد حتى الآن.",
  adminOnly: "هذه الصفحة للمدير فقط.",
};

export const messages: Record<Language, Messages> = { en, fr, ar };

export function isLanguage(value: string | undefined): value is Language {
  return languages.includes(value as Language);
}

// Fills in {placeholders}: fill("Hello, {name}", { name: "Sara" }) → "Hello, Sara"
export function fill(text: string, values: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}
