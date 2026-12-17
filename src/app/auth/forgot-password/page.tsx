import Link from "next/link";
import { ForgotPasswordForm } from "@/src/components/auth/forgot-password-form";

export default function Page() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4 py-8">
      <h1 className="text-2xl font-bold">Reset Password</h1>
      <ForgotPasswordForm />
      <Link href="/auth/login" className="w-fit text-sm hover:text-primary">
        ← Back to login
      </Link>
    </main>
  );
}
