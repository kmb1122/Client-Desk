"use client";

import { useState } from "react";
import { createCheckout } from "@/src/lib/actions/create-checkout";
import { Button } from "@/src/components/ui/button";
import { ErrorMessage } from "@/src/components/ui/error-message";

interface PayButtonProps {
  workRequestId: string;
  // the formatted price, such as $450.00
  price: string;
}

export function PayButton({ workRequestId, price }: PayButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handlePay() {
    setError(null);
    setLoading(true);
    try {
      const result = await createCheckout(workRequestId);
      if (result.ok) {
        window.location.assign(result.data);
        return;
      }
      setError(result.error);
    } catch {
      setError("We couldn't start the payment. Please try again");
    }
    setLoading(false);
  }

  return (
    <div className="flex flex-col gap-3">
      <Button onClick={handlePay} disabled={loading}>
        {loading ? "Opening Checkout..." : `Pay ${price}`}
      </Button>
      <ErrorMessage message={error} />
    </div>
  );
}
