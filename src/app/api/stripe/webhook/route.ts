import { revalidatePath } from "next/cache";
import type Stripe from "stripe";
import { recordPayment } from "@/src/lib/stripe/record-payment";
import { getStripe } from "@/src/lib/stripe/server";

// Stripe calls this after a payment, even if the client closes the page early.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("Missing STRIPE_WEBHOOK_SECRET");
    return new Response("Webhook isn't configured", { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing signature", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    // the signature proves the message came from Stripe; it needs the unparsed body
    event = await getStripe().webhooks.constructEventAsync(
      await request.text(),
      signature,
      secret,
    );
  } catch (error) {
    console.error("Webhook verification failed:", (error as Error).message);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    try {
      const workRequestId = await recordPayment(event.data.object);
      if (workRequestId) {
        revalidatePath(`/client/requests/${workRequestId}`);
        revalidatePath(`/developer/requests/${workRequestId}`);
      }
    } catch (error) {
      // an error status makes Stripe send the event again later
      console.error("Failed to record payment:", error);
      return new Response("Failed to record payment", { status: 500 });
    }
  }

  return new Response("OK");
}
