import "server-only";

import Stripe from "stripe";

let stripe: Stripe | undefined;

// Created on first use, so a build doesn't need the key. ClientDesk only takes
// sandbox payments, so a live key is refused rather than charging a real card.
export function getStripe(): Stripe {
  if (stripe) return stripe;

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("Missing STRIPE_SECRET_KEY");
  }
  if (!/^(sk|rk)_test_/.test(key)) {
    throw new Error("STRIPE_SECRET_KEY must be a sandbox (test) key");
  }

  stripe = new Stripe(key);
  return stripe;
}
