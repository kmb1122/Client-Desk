"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInAsGuest } from "@/src/lib/auth/guest-sign-in";
import { Button } from "@/src/components/ui/button";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { Role } from "@/src/types/role";

const guests = [
  { role: Role.Developer, label: "Guest Developer" },
  { role: Role.Client, label: "Guest Client" },
];

export function GuestSignIn() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loadingRole, setLoadingRole] = useState<Role | null>(null);

  async function handleGuestSignIn(role: Role) {
    setError(null);
    setLoadingRole(role);
    try {
      const result = await signInAsGuest(role);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(`/${result.data}/dashboard`);
    } catch {
      setError("We couldn't sign you in as a guest. Please try again");
    } finally {
      setLoadingRole(null);
    }
  }

  return (
    <section
      aria-labelledby="guest-heading"
      className="flex flex-col gap-4 border-t border-border pt-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="guest-heading" className="font-medium">
          Just looking around?
        </h2>
        <p className="text-sm text-muted">
          Try a shared demo account. Other guests can see what you add.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {guests.map(({ role, label }) => (
          <Button
            key={role}
            variant="secondary"
            fullWidth
            onClick={() => handleGuestSignIn(role)}
            disabled={loadingRole !== null}
          >
            {loadingRole === role ? "Signing In..." : label}
          </Button>
        ))}
      </div>
      <ErrorMessage message={error} />
    </section>
  );
}
