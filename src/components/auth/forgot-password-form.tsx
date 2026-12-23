"use client";

import { useState } from "react";
import { requestPasswordReset } from "@/src/lib/auth/password-reset";
import { Button } from "@/src/components/ui/button";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { SuccessMessage } from "@/src/components/ui/success-message";
import { TextField } from "@/src/components/ui/text-field";

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email") as string;

    setError(null);
    setLoading(true);
    const result = await requestPasswordReset(email);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setIsSent(true);
  }

  if (isSent) {
    return (
      <SuccessMessage>
        If an account exists for that email, we&apos;ve sent a link to reset your
        password. Check your spam folder if you don&apos;t see it.
      </SuccessMessage>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <p className="text-muted">
        Enter your email and we&apos;ll send you a link to reset your password.
      </p>
      <TextField label="Email" name="email" type="email" required />
      <ErrorMessage message={error} />
      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Sending..." : "Send Reset Link"}
      </Button>
    </form>
  );
}
