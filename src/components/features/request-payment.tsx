import { PayButton } from "@/src/components/features/pay-button";
import { Badge } from "@/src/components/ui/badge";
import { Card } from "@/src/components/ui/card";
import { Detail, DetailList } from "@/src/components/ui/detail-list";
import { Section } from "@/src/components/ui/section";
import { MIN_PAYMENT_CENTS } from "@/src/lib/validation/work-request";
import { Role } from "@/src/types/role";
import { WorkRequestStatus, type WorkRequest } from "@/src/types/work-request";

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

interface RequestPaymentProps {
  role: Role;
  request: WorkRequest & { id: string };
}

// only finished work with a price can be paid for, so anything else shows nothing
export function RequestPayment({ role, request }: RequestPaymentProps) {
  const { payment, proposal, status } = request;
  if (
    status !== WorkRequestStatus.Completed ||
    !proposal ||
    proposal.priceCents < MIN_PAYMENT_CENTS
  ) {
    return null;
  }

  return (
    <Section
      title="Payment"
      aside={
        <Badge tone={payment ? "success" : "warning"}>
          {payment ? "Paid" : "Payment Due"}
        </Badge>
      }
    >
      <Card>
        {payment ? (
          <DetailList>
            <Detail label="Amount paid">
              {priceFormat.format(payment.amountCents / 100)}
            </Detail>
            <Detail label="Paid on">
              {new Date(payment.paidAt).toLocaleDateString()}
            </Detail>
          </DetailList>
        ) : role === Role.Client ? (
          <div className="flex flex-col gap-4">
            <p>The work is finished and ready to be paid for.</p>
            <p className="text-sm text-muted">
              This is a demo, so no real money is taken. Don&apos;t enter a real
              card: use 4242 4242 4242 4242 with any future date and any
              security code.
            </p>
            <PayButton
              workRequestId={request.id}
              price={priceFormat.format(proposal.priceCents / 100)}
            />
          </div>
        ) : (
          <p>
            Waiting for your client to pay{" "}
            {priceFormat.format(proposal.priceCents / 100)}.
          </p>
        )}
      </Card>
    </Section>
  );
}
