"use server";

import { adminAuth } from "@/src/lib/firebase/admin";
import { GUEST_IDS } from "@/src/lib/auth/guest";
import { createSession } from "@/src/lib/auth/session";
import type { ActionResult } from "@/src/types/action-result";
import { Role } from "@/src/types/role";

const GUEST_ERROR = "Guest sign-in isn't available right now. Please try again later";

// Signs in entirely on the server. The browser only gets the session cookie, never
// a Firebase token, so a guest can't change or delete the shared account.
export async function signInAsGuest(role: Role): Promise<ActionResult<Role>> {
  if (role !== Role.Developer && role !== Role.Client) {
    return { ok: false, error: "Choose a valid guest account" };
  }

  try {
    const uid = GUEST_IDS[role];
    // a custom token for a missing user would create one without a role, so check first
    const user = await adminAuth.getUser(uid);
    if (user.customClaims?.role !== role) {
      console.error("Guest account has the wrong role:", uid);
      return { ok: false, error: GUEST_ERROR };
    }

    const customToken = await adminAuth.createCustomToken(uid);
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: customToken, returnSecureToken: true }),
        cache: "no-store",
      },
    );
    const result: { idToken?: string } = await response.json();
    if (!response.ok || !result.idToken) {
      console.error("Guest token exchange failed:", response.status);
      return { ok: false, error: GUEST_ERROR };
    }

    const session = await createSession(result.idToken);
    if (!session.ok) {
      console.error("Failed to create guest session:", session.error);
      return { ok: false, error: GUEST_ERROR };
    }
    return { ok: true, data: role };
  } catch (error) {
    console.error("Guest sign-in failed:", error);
    return { ok: false, error: GUEST_ERROR };
  }
}
