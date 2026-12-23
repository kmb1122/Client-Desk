import Link from "next/link";
import { RequestStatusBadge } from "@/src/components/features/request-status-badge";
import { Card } from "@/src/components/ui/card";
import type { WorkRequest } from "@/src/types/work-request";

interface RequestCardProps {
  request: WorkRequest & { id: string };
  // omit when the client is already clear from the page (e.g. client details)
  clientName?: string;
}

export function RequestCard({ request, clientName }: RequestCardProps) {
  return (
    <Link
      href={`/developer/requests/${request.id}`}
      prefetch={false}
      // grid stretches the Card to the link's full height, so cards in a row match the tallest one
      className="grid h-full rounded-xl transition-shadow hover:ring-2 hover:ring-primary"
    >
      <Card>
        <div className="flex h-full flex-col gap-1">
          <p className="font-medium wrap-anywhere">{request.title}</p>
          {clientName && (
            <p className="text-sm wrap-anywhere text-muted">{clientName}</p>
          )}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
            <RequestStatusBadge status={request.status} />
            <p className="text-sm text-muted">
              Submitted {request.submittedAt.toLocaleDateString()}
            </p>
          </div>
        </div>
      </Card>
    </Link>
  );
}
