import { Role } from "@/src/types/role";

// The shared demo accounts, created by scripts/seed-guests.mjs. Each ID is used
// for both the Firebase Auth user and its Firestore document.
export const GUEST_IDS: Record<Role, string> = {
  [Role.Developer]: "guest-developer",
  [Role.Client]: "guest-client",
};

export function isGuest(uid: string): boolean {
  return Object.values(GUEST_IDS).includes(uid);
}
