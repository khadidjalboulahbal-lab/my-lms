import { redirect } from "next/navigation";
import { SignupForm } from "@/components/AuthForms";
import { Card } from "@/components/forms";
import { getProfile } from "@/lib/auth";
import { getMessages } from "@/i18n/server";

export const instant = false;

export default async function SignupPage() {
  if (await getProfile()) redirect("/dashboard");
  const { t } = await getMessages();
  return (
    <Card title={t.signupTitle}>
      <SignupForm t={t} />
    </Card>
  );
}
