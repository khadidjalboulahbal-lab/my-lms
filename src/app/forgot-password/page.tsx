import { ForgotForm } from "@/components/AuthForms";
import { Card } from "@/components/forms";
import { getMessages } from "@/i18n/server";

export const instant = false;

export default async function ForgotPasswordPage() {
  const { t } = await getMessages();
  return (
    <Card title={t.forgotTitle}>
      <ForgotForm t={t} />
    </Card>
  );
}
