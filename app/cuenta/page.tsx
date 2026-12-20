import { redirect } from "next/navigation";
import PasswordForm from "@/components/auth/password-form";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CuentaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?volver=/cuenta");
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <PasswordForm name={user.name} email={user.email} />
    </div>
  );
}
