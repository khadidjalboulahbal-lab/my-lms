"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  logIn,
  requestPasswordReset,
  signUp,
  updatePassword,
  type FormState,
} from "@/app/auth/actions";
import { fill, type Messages } from "@/i18n/messages";
import { Field, Notice, SubmitButton } from "./forms";

const empty: FormState = {};

export function SignupForm({ t }: { t: Messages }) {
  const [state, action] = useActionState(signUp, empty);
  if (state.done) {
    return (
      <div className="space-y-3">
        <h2 className="font-semibold">{t.signupCheckEmailTitle}</h2>
        <Notice kind="success">{fill(t.signupCheckEmailText, { email: state.email ?? "" })}</Notice>
        <Link href="/login" className="inline-block text-sm font-medium text-teal-800 underline">
          {t.navLogin}
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      {state.error && <Notice kind="error">{t[state.error]}</Notice>}
      <Field label={t.fieldFullName} name="full_name" autoComplete="name" />
      <Field label={t.fieldEmail} name="email" type="email" autoComplete="email" />
      <Field
        label={t.fieldPassword}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint={t.passwordHint}
      />
      <SubmitButton>{t.signupButton}</SubmitButton>
      <p className="text-sm text-slate-600">
        {t.signupHaveAccount}{" "}
        <Link href="/login" className="font-medium text-teal-800 underline">
          {t.navLogin}
        </Link>
      </p>
    </form>
  );
}

export function LoginForm({ t, linkError }: { t: Messages; linkError: boolean }) {
  const [state, action] = useActionState(logIn, empty);
  return (
    <form action={action} className="space-y-4">
      {linkError && !state.error && <Notice kind="error">{t.errLinkExpired}</Notice>}
      {state.error && <Notice kind="error">{t[state.error]}</Notice>}
      <Field label={t.fieldEmail} name="email" type="email" autoComplete="email" />
      <Field label={t.fieldPassword} name="password" type="password" autoComplete="current-password" />
      <SubmitButton>{t.loginButton}</SubmitButton>
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <Link href="/forgot-password" className="text-teal-800 underline">
          {t.loginForgot}
        </Link>
        <span className="text-slate-600">
          {t.loginNoAccount}{" "}
          <Link href="/signup" className="font-medium text-teal-800 underline">
            {t.navSignup}
          </Link>
        </span>
      </div>
    </form>
  );
}

export function ForgotForm({ t }: { t: Messages }) {
  const [state, action] = useActionState(requestPasswordReset, empty);
  if (state.done) {
    return (
      <div className="space-y-3">
        <Notice kind="success">{fill(t.forgotSentText, { email: state.email ?? "" })}</Notice>
        <Link href="/login" className="inline-block text-sm font-medium text-teal-800 underline">
          {t.backToLogin}
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <p className="text-sm text-slate-600">{t.forgotText}</p>
      {state.error && <Notice kind="error">{t[state.error]}</Notice>}
      <Field label={t.fieldEmail} name="email" type="email" autoComplete="email" />
      <SubmitButton>{t.forgotButton}</SubmitButton>
      <Link href="/login" className="inline-block text-sm text-teal-800 underline">
        {t.backToLogin}
      </Link>
    </form>
  );
}

export function ResetForm({ t }: { t: Messages }) {
  const [state, action] = useActionState(updatePassword, empty);
  if (state.done) {
    return (
      <div className="space-y-3">
        <Notice kind="success">{t.resetDone}</Notice>
        <Link href="/dashboard" className="inline-block text-sm font-medium text-teal-800 underline">
          {t.navDashboard}
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      {state.error && <Notice kind="error">{t[state.error]}</Notice>}
      <Field
        label={t.fieldNewPassword}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint={t.passwordHint}
      />
      <SubmitButton>{t.resetButton}</SubmitButton>
    </form>
  );
}
