"use client";

import { Button } from "@/src/components/ui/button";
import { registerDeveloper } from "@/src/lib/actions/developer-registration";
import { useState } from "react";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { SuccessMessage } from "@/src/components/ui/success-message";
import { TextField } from "@/src/components/ui/text-field";
import { TextLink } from "@/src/components/ui/text-link";
import { AuthShell } from "@/src/components/auth/auth-shell";

export default function Page() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    // clear error/success state in case user retries after error
    setError(null);
    setSuccess(null);

    setLoading(true);
    try {
      const result = await registerDeveloper(formData);
      if (!result.ok) {
        setError(result.error);
        setSuccess(null);
      } else {
        setSuccess(result.data);
        setError(null);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setSuccess(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Developer Registration"
      description={
        success ? undefined : "Create an account to manage your client requests."
      }
      footer={
        success ? undefined : (
          <p>
            Already have an account?{" "}
            <TextLink href="/auth/login">Sign in</TextLink>
          </p>
        )
      }
    >
      {success ? (
        <>
          <SuccessMessage>{success}</SuccessMessage>
          <Button href="/auth/login" fullWidth>
            Go to Sign In
          </Button>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <TextField label="Full Name" name="name" type="text" required />
          <TextField label="Email" name="email" type="email" required />
          <TextField
            label="Password"
            name="password"
            type="password"
            required
          />
          <ErrorMessage message={error} />
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
