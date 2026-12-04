import { ResetForm } from "@/components/AuthForms";
import { Card } from "@/components/forms";
import { requireProfile } from "@/lib/auth";
import { getMessages } from "@/i18n/server";

export const instant = false;

// Reached from the link in the password-reset email, which logs the person in first.
export default async function ResetPasswordPage() {
  await requireProfile();
  const { t } = await getMessages();
  return (
    <Card title={t.resetTitle}>
      <ResetForm t={t} />
    </Card>
  );
}
