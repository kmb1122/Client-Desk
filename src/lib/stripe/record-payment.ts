import "server-only";

import type Stripe from "stripe";
import { adminDb } from "@/src/lib/firebase/admin";

// Marks a request as paid. The webhook and the return page both call this, in either
// order and sometimes at once, so a payment that's already saved is left alone.
// The session must come from Stripe itself, never from the browser.
// Returns the request's ID, or null if this isn't a paid ClientDesk checkout.
export async function recordPayment(
  session: Stripe.Checkout.Session,
): Promise<string | null> {
  const workRequestId = session.metadata?.workRequestId;
  if (
    !workRequestId ||
    session.payment_status !== "paid" ||
    session.amount_total === null
  ) {
    return null;
  }
  const amountCents = session.amount_total;
  const requestRef = adminDb.collection("workRequests").doc(workRequestId);

  return adminDb.runTransaction(async (transaction) => {
    const request = (await transaction.get(requestRef)).data();
    if (!request) {
      console.error("Payment received for a missing request:", session.id);
      return null;
    }

    if (!request.payment) {
      transaction.update(requestRef, {
        payment: {
          sessionId: session.id,
          amountCents,
          paidAt: new Date().toISOString(),
        },
      });
    } else if (request.payment.sessionId !== session.id) {
      console.error("Request was paid for twice:", workRequestId, session.id);
    }
    return workRequestId;
  });
}
