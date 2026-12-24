"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import Stripe from "stripe";
import { adminDb } from "@/src/lib/firebase/admin";
import { requireClientId } from "@/src/lib/access-checks/require-client-id";
import { recordPayment } from "@/src/lib/stripe/record-payment";
import { getStripe } from "@/src/lib/stripe/server";
import { MIN_PAYMENT_CENTS } from "@/src/lib/validation/work-request";
import type { ActionResult } from "@/src/types/action-result";
import { WorkRequestStatus } from "@/src/types/work-request";

// Returns null if this Stripe account doesn't have the checkout, which happens if the
// app was moved to another account after the checkout was created.
async function findCheckout(
  stripe: Stripe,
  sessionId: string,
): Promise<Stripe.Checkout.Session | null> {
  try {
    return await stripe.checkout.sessions.retrieve(sessionId);
  } catch (error) {
    if (
      error instanceof Stripe.errors.StripeInvalidRequestError &&
      error.code === "resource_missing"
    ) {
      return null;
    }
    throw error;
  }
}

// Returns the address of a Stripe-hosted page where the client can pay for finished
// work. The price comes from the approved proposal, never from the browser.
export async function createCheckout(
  workRequestId: string,
): Promise<ActionResult<string>> {
  if (
    typeof workRequestId !== "string" ||
    !workRequestId.trim() ||
    workRequestId.includes("/")
  ) {
    return { ok: false, error: "A valid work request is required" };
  }

  try {
    const clientResult = await requireClientId();
    if (!clientResult.ok) {
      return { ok: false, error: "You must be signed in as a client to pay" };
    }

    const requestRef = adminDb.collection("workRequests").doc(workRequestId);
    const request = (await requestRef.get()).data();
    if (!request || request.clientId !== clientResult.data) {
      return { ok: false, error: "Work request not found" };
    }
    if (request.payment) {
      return { ok: false, error: "This request is already paid. Please refresh the page" };
    }
    const priceCents = request.proposal?.priceCents;
    if (
      request.status !== WorkRequestStatus.Completed ||
      typeof priceCents !== "number" ||
      priceCents < MIN_PAYMENT_CENTS
    ) {
      return { ok: false, error: "This request isn't ready for payment" };
    }

    const stripe = getStripe();
    const previousId: string | undefined = request.checkoutSessionId;
    if (previousId) {
      const previous = await findCheckout(stripe, previousId);
      if (previous && (await recordPayment(previous))) {
        revalidatePath(`/client/requests/${workRequestId}`);
        revalidatePath(`/developer/requests/${workRequestId}`);
        return { ok: false, error: "This request is already paid. Please refresh the page" };
      }
      // go back to the unfinished checkout, so the client can't pay twice
      if (previous?.status === "open" && previous.url) {
        return { ok: true, data: previous.url };
      }
    }

    const origin = (await headers()).get("origin");
    if (!origin) {
      return { ok: false, error: "We couldn't start the payment. Please try again" };
    }

    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        // some Stripe accounts turn this on by default, and it can't be limited to cards
        managed_payments: { enabled: false },
        // cards are confirmed straight away, so there are no pending payments to track
        allowed_payment_method_types: ["card"],
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: priceCents,
              product_data: { name: request.title },
            },
          },
        ],
        // the Stripe account is shared with other projects, so name this one here
        branding_settings: { display_name: "ClientDesk" },
        metadata: { workRequestId },
        // Stripe replaces {CHECKOUT_SESSION_ID} with the real ID
        success_url: `${origin}/api/stripe/return?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/client/requests/${workRequestId}`,
      },
      {
        // Two clicks at the same time get the same checkout instead of one each.
        // Stripe also repeats failures for the same key, so it changes every minute.
        idempotencyKey: [
          "checkout",
          workRequestId,
          previousId ?? "first",
          origin,
          Math.floor(Date.now() / 60_000),
        ].join("-"),
      },
    );
    if (!session.url) {
      return { ok: false, error: "We couldn't start the payment. Please try again" };
    }

    await requestRef.update({ checkoutSessionId: session.id });
    return { ok: true, data: session.url };
  } catch (error) {
    console.error("Failed to create checkout:", error);
    return { ok: false, error: "We couldn't start the payment. Please try again" };
  }
}
