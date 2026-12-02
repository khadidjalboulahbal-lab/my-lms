import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { Card } from "@/components/forms";
import { getProfile } from "@/lib/auth";
import { getMessages } from "@/i18n/server";

export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getProfile()) redirect("/dashboard");
  const { t } = await getMessages();
  const { error } = await searchParams;
  return (
    <Card title={t.loginTitle}>
      <LoginForm t={t} linkError={error === "link"} />
    </Card>
  );
}
