import { AuthShell } from "@/src/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/src/components/auth/forgot-password-form";
import { BackLink } from "@/src/components/ui/back-link";

export default function Page() {
  return (
    <AuthShell
      title="Reset Password"
      footer={<BackLink href="/auth/login">Back to sign in</BackLink>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
