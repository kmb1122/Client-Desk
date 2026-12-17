"use client";

import { FirebaseError } from "firebase/app";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/src/lib/firebase/client";
import type { ActionResult } from "@/src/types/action-result";

export async function requestPasswordReset(
  email: string,
): Promise<ActionResult<null>> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return { ok: true, data: null };
  } catch (error) {
    const code = error instanceof FirebaseError ? error.code : "unknown";
    switch (code) {
      case "auth/user-not-found":
        // act as if it worked, so nobody can find out who has an account
        return { ok: true, data: null };
      case "auth/invalid-email":
        return { ok: false, error: "Please enter a valid email address" };
      case "auth/too-many-requests":
        return {
          ok: false,
          error: "Too many attempts. Please wait a few minutes and try again",
        };
      default:
        console.error("Failed to send password reset email:", code);
        return {
          ok: false,
          error: "We couldn't send the reset email. Please try again",
        };
    }
  }
}
