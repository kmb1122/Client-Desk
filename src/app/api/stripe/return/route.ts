import { NextResponse, type NextRequest } from "next/server";
import { recordPayment } from "@/src/lib/stripe/record-payment";
import { getStripe } from "@/src/lib/stripe/server";

// Stripe sends the client here after paying. Asking Stripe about the session shows the
// payment straight away, without waiting for the webhook. It's safe without a sign-in
// check: the result comes from Stripe, and the request page checks who is viewing it.
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id");
  let path = "/client/dashboard";

  if (sessionId?.startsWith("cs_test_")) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      const workRequestId = await recordPayment(session);
      if (workRequestId) path = `/client/requests/${workRequestId}`;
    } catch (error) {
      console.error("Failed to confirm payment on return:", error);
    }
  }

  return NextResponse.redirect(new URL(path, request.url));
}
