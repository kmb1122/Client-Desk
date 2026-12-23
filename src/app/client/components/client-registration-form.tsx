"use client";

import { useState } from "react";
import { AuthShell } from "@/src/components/auth/auth-shell";
import { Button } from "@/src/components/ui/button";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { SuccessMessage } from "@/src/components/ui/success-message";
import { TextField } from "@/src/components/ui/text-field";
import { completeClientRegistration } from "@/src/lib/actions/create-client-invitations";

interface ClientRegistrationFormProps {
  uid: string;
  token: string;
  name: string;
  email: string;
}

export function ClientRegistrationForm({
  uid,
  token,
  name,
  email,
}: ClientRegistrationFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await completeClientRegistration(
        uid,
        token,
        new FormData(event.currentTarget),
      );

      if (!result.ok) {
        setError(result.error);
        setSuccess(false);
      } else {
        setSuccess(true);
        setError(null);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Client Registration"
      description={
        success ? undefined : "Choose a password to finish setting up your account."
      }
    >
      {success ? (
        <>
          <SuccessMessage>
            Your account is ready. You can now sign in.
          </SuccessMessage>
          <Button href="/auth/login" fullWidth>
            Go to Sign In
          </Button>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="client-name" className="text-sm font-medium">
              Full Name
            </label>
            <input id="client-name" value={name} readOnly className="w-full" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="client-email" className="text-sm font-medium">
              Email Address
            </label>
            <input
              id="client-email"
              type="email"
              value={email}
              readOnly
              className="w-full"
            />
          </div>
          <TextField
            label="Create Password"
            name="password"
            type="password"
            required
          />
          <ErrorMessage message={error} />
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Registering..." : "Create Account"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
