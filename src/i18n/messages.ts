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
    "Build your trainings, with their modules and lessons, in",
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

  // Training builder
  navTrainings: "My trainings",
  trainingsTitle: "My trainings",
  trainingsEmpty: "No trainings yet. Create your first one below.",
  trainingsNewTitle: "New training",
  trainingsNewPlaceholder: "e.g. Classroom management for new teachers",
  trainingsCreate: "Create",
  trainingsBy: "by {name}",
  trainingsModulesCount: "{n} modules · {l} lessons",
  editBack: "All trainings",
  editDetails: "Details",
  fieldTitle: "Title",
  fieldDescription: "Description",
  fieldHours: "Total hours",
  certRule: "Certificate rule",
  certMinAttendance: "Minimum attendance at live sessions (%)",
  certAllTasks: "All tasks must be marked pass",
  certMinQuiz: "Minimum quiz average (%), leave empty for none",
  save: "Save",
  saved: "Saved.",
  deleteTraining: "Delete this training",
  confirmDeleteTraining: "Delete this training with all its modules, lessons and groups? This cannot be undone.",
  outlineTitle: "Modules and lessons",
  outlineEmpty: "No modules yet. Add the first one below.",
  addModule: "Add module",
  newModulePlaceholder: "Module title",
  addLesson: "Add lesson",
  newLessonPlaceholder: "Lesson title",
  moveUp: "Move up",
  moveDown: "Move down",
  rename: "Rename",
  delete: "Delete",
  edit: "Edit",
  confirmDeleteModule: "Delete this module and all its lessons?",
  confirmDeleteLesson: "Delete this lesson?",
  noLessons: "No lessons in this module yet.",
  lessonBack: "Back to the training",
  lessonContent: "Lesson content",
  fieldBody: "Text",
  fieldBodyHint: "Leave an empty line between paragraphs.",
  fieldVideo: "Video link (YouTube or Vimeo)",
  fieldVideoHint: "Tip: on YouTube choose 'Unlisted' so only people with the link can watch.",
  errVideo: "This doesn't look like a YouTube or Vimeo link.",
  filesTitle: "Files (PDF, slides, documents)",
  filesHint: "Up to 50 MB per file.",
  filesUpload: "Upload files",
  filesUploading: "Uploading {name}…",
  filesTooBig: "{name} is larger than 50 MB.",
  filesFailed: "{name} could not be uploaded.",
  filesNone: "No files yet.",
  confirmDeleteFile: "Remove this file?",
  previewTitle: "How participants will see it",
  download: "Download",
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
    "Créez vos formations, avec leurs modules et leçons, dans",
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

  // Training builder
  navTrainings: "Mes formations",
  trainingsTitle: "Mes formations",
  trainingsEmpty: "Aucune formation pour l'instant. Créez la première ci-dessous.",
  trainingsNewTitle: "Nouvelle formation",
  trainingsNewPlaceholder: "ex. Gestion de classe pour nouveaux enseignants",
  trainingsCreate: "Créer",
  trainingsBy: "par {name}",
  trainingsModulesCount: "{n} modules · {l} leçons",
  editBack: "Toutes les formations",
  editDetails: "Informations",
  fieldTitle: "Titre",
  fieldDescription: "Description",
  fieldHours: "Nombre d'heures",
  certRule: "Règle du certificat",
  certMinAttendance: "Présence minimale aux séances en direct (%)",
  certAllTasks: "Tous les travaux doivent être validés",
  certMinQuiz: "Moyenne minimale aux quiz (%), vide si aucune",
  save: "Enregistrer",
  saved: "Enregistré.",
  deleteTraining: "Supprimer cette formation",
  confirmDeleteTraining: "Supprimer cette formation avec tous ses modules, leçons et groupes ? Action irréversible.",
  outlineTitle: "Modules et leçons",
  outlineEmpty: "Aucun module pour l'instant. Ajoutez le premier ci-dessous.",
  addModule: "Ajouter un module",
  newModulePlaceholder: "Titre du module",
  addLesson: "Ajouter une leçon",
  newLessonPlaceholder: "Titre de la leçon",
  moveUp: "Monter",
  moveDown: "Descendre",
  rename: "Renommer",
  delete: "Supprimer",
  edit: "Modifier",
  confirmDeleteModule: "Supprimer ce module et toutes ses leçons ?",
  confirmDeleteLesson: "Supprimer cette leçon ?",
  noLessons: "Aucune leçon dans ce module pour l'instant.",
  lessonBack: "Retour à la formation",
  lessonContent: "Contenu de la leçon",
  fieldBody: "Texte",
  fieldBodyHint: "Laissez une ligne vide entre les paragraphes.",
  fieldVideo: "Lien vidéo (YouTube ou Vimeo)",
  fieldVideoHint: "Astuce : sur YouTube, choisissez « Non répertoriée » pour que seules les personnes ayant le lien puissent regarder.",
  errVideo: "Ce lien ne ressemble pas à un lien YouTube ou Vimeo.",
  filesTitle: "Fichiers (PDF, diapositives, documents)",
  filesHint: "Jusqu'à 50 Mo par fichier.",
  filesUpload: "Ajouter des fichiers",
  filesUploading: "Envoi de {name}…",
  filesTooBig: "{name} dépasse 50 Mo.",
  filesFailed: "{name} n'a pas pu être envoyé.",
  filesNone: "Aucun fichier pour l'instant.",
  confirmDeleteFile: "Retirer ce fichier ?",
  previewTitle: "Ce que verront les participants",
  download: "Télécharger",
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
    "أنشئ تكويناتك بوحداتها ودروسها في",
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

  // Training builder
  navTrainings: "تكويناتي",
  trainingsTitle: "تكويناتي",
  trainingsEmpty: "لا توجد تكوينات بعد. أنشئ أول تكوين أدناه.",
  trainingsNewTitle: "تكوين جديد",
  trainingsNewPlaceholder: "مثال: تسيير القسم للأساتذة الجدد",
  trainingsCreate: "إنشاء",
  trainingsBy: "يقدّمه {name}",
  trainingsModulesCount: "{n} وحدات · {l} دروس",
  editBack: "كل التكوينات",
  editDetails: "المعلومات",
  fieldTitle: "العنوان",
  fieldDescription: "الوصف",
  fieldHours: "عدد الساعات",
  certRule: "شروط الشهادة",
  certMinAttendance: "أدنى نسبة حضور للحصص المباشرة (%)",
  certAllTasks: "يجب قبول جميع الأعمال",
  certMinQuiz: "أدنى معدل في الاختبارات (%)، اتركه فارغًا إن لم يكن مطلوبًا",
  save: "حفظ",
  saved: "تم الحفظ.",
  deleteTraining: "حذف هذا التكوين",
  confirmDeleteTraining: "حذف هذا التكوين بكل وحداته ودروسه وأفواجه؟ لا يمكن التراجع عن ذلك.",
  outlineTitle: "الوحدات والدروس",
  outlineEmpty: "لا توجد وحدات بعد. أضف أول وحدة أدناه.",
  addModule: "إضافة وحدة",
  newModulePlaceholder: "عنوان الوحدة",
  addLesson: "إضافة درس",
  newLessonPlaceholder: "عنوان الدرس",
  moveUp: "إلى الأعلى",
  moveDown: "إلى الأسفل",
  rename: "إعادة التسمية",
  delete: "حذف",
  edit: "تعديل",
  confirmDeleteModule: "حذف هذه الوحدة وكل دروسها؟",
  confirmDeleteLesson: "حذف هذا الدرس؟",
  noLessons: "لا توجد دروس في هذه الوحدة بعد.",
  lessonBack: "العودة إلى التكوين",
  lessonContent: "محتوى الدرس",
  fieldBody: "النص",
  fieldBodyHint: "اترك سطرًا فارغًا بين الفقرات.",
  fieldVideo: "رابط الفيديو (YouTube أو Vimeo)",
  fieldVideoHint: "نصيحة: في YouTube اختر «غير مدرج» حتى لا يشاهده إلا من لديه الرابط.",
  errVideo: "لا يبدو هذا رابطًا من YouTube أو Vimeo.",
  filesTitle: "الملفات (PDF، شرائح، وثائق)",
  filesHint: "حتى 50 ميغابايت للملف.",
  filesUpload: "رفع ملفات",
  filesUploading: "جارٍ رفع {name}…",
  filesTooBig: "حجم {name} أكبر من 50 ميغابايت.",
  filesFailed: "تعذّر رفع {name}.",
  filesNone: "لا توجد ملفات بعد.",
  confirmDeleteFile: "إزالة هذا الملف؟",
  previewTitle: "كما سيراه المتكوّنون",
  download: "تحميل",
};

export const messages: Record<Language, Messages> = { en, fr, ar };

export function isLanguage(value: string | undefined): value is Language {
  return languages.includes(value as Language);
}

// Fills in {placeholders}: fill("Hello, {name}", { name: "Sara" }) → "Hello, Sara"
export function fill(text: string, values: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}
