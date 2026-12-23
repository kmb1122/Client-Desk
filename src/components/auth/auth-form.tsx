"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "@/src/lib/auth/sign-in-out";
import { Button } from "@/src/components/ui/button";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { TextField } from "@/src/components/ui/text-field";
import { TextLink } from "@/src/components/ui/text-link";
import type { ServerUser } from "@/src/types/server-user";
import { Role } from "@/src/types/role";


interface AuthFormProps {
  serverUser: ServerUser | null;
}

export default function AuthForm({ serverUser }: AuthFormProps) {
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSignIn(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // reset error state in case user is retrying
    setError(null);

    setLoading(true);
    const result = await signIn(email, password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error ?? 'Sign in failed');
      return;
    }
    const user = result.data;

    let role: Role;
    try {
      const idTokenResult = await user.getIdTokenResult();
      const claims = idTokenResult.claims;

      if (!claims.role) {
        throw new Error("Role claim is missing");
      } else {
        if (claims.role === Role.Developer || claims.role === Role.Client) {
          role = claims.role;
        } else {
          throw new Error("Invalid role claim");
        }
      }
    } catch (error) {
      setError(`Error fetching role: ${error}`);
      return;
    }
    if (role) {
      router.push(`/${role}/dashboard`);
    }
  }

  async function handleSignOut() {
    // reset error state in case user is retrying
    setError(null);

    setLoading(true);
    try {
      const result = await signOut();
      if (!result.ok) {
        setLoading(false);
        setError("Error signing out, please try again");
        return;
      }
    } catch {
      setLoading(false);
      setError("Error signing out, please try again");
      return;
    }
    setLoading(false);
    router.push('/auth/login');
  }

  if (serverUser) {
    return (
      <div className="flex flex-col gap-4">
        <p className="wrap-anywhere">
          Signed in as <span className="font-medium">{serverUser.email}</span>
        </p>
        <ErrorMessage message={error} />
        <Button fullWidth onClick={() => router.push(`/${serverUser.role}/dashboard`)}>
          Continue to Dashboard
        </Button>
        <Button variant="secondary" fullWidth onClick={handleSignOut} disabled={loading}>
          {loading ? "Signing Out..." : "Sign Out"}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSignIn} className="flex flex-col gap-5">
      <TextField label="Email" name="email" type="email" required />
      <TextField label="Password" name="password" type="password" required />
      <ErrorMessage message={error} />
      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Signing In..." : "Sign In"}
      </Button>
      <p className="text-center text-sm">
        <TextLink href="/auth/forgot-password">Forgot password?</TextLink>
      </p>
    </form>
  );
}
