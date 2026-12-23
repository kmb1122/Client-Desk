import Link from "next/link";
import { Role } from "@/src/types/role";
import { Client } from "@/src/types/client";
import { WorkRequestStatus, type WorkRequest } from "@/src/types/work-request";
import { Card } from "@/src/components/ui/card";
import { requestStatusLabel } from "@/src/lib/data/request-status-label";
import { RequestActions } from "@/src/components/features/request-actions";
import { RequestComments } from "@/src/components/features/request-comments";

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// the date has no time, so format it in UTC to keep it from shifting a day
function formatCalendarDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
}

interface RequestDisplayProps {
  role: Role;
  request: WorkRequest & { id: string };
  client?: Client | null;
}

export default function RequestDisplay({ role, request, client }: RequestDisplayProps) {
  let dashboardLink;
  switch (role) {
    case Role.Client:
      dashboardLink = "/client/dashboard";
      break;
    case Role.Developer:
      dashboardLink = "/developer/dashboard";
      break;
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <Link
        href={dashboardLink}
        prefetch={false}
        className="w-fit text-sm hover:text-primary"
      >
        ← Back to dashboard
      </Link>
      <h1 className="text-2xl font-bold">{request.title}</h1>
      <Card>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          { role === Role.Developer && (
            <>
              <dt className="text-sm text-muted">Client</dt>
              <dd>
                {client ? (
                  <Link
                    href={`/developer/clients/${client.authUserId}`}
                    prefetch={false}
                    className="hover:text-primary"
                  >
                    {client.name}
                  </Link>
                ) : (
                  "Unknown client"
                )}
              </dd>
            </>
          )}
          <dt className="text-sm text-muted">Status</dt>
          <dd>{requestStatusLabel(request.status)}</dd>
          <dt className="text-sm text-muted">Submitted</dt>
          <dd>{request.submittedAt.toLocaleDateString()}</dd>
        </dl>
      </Card>
      <section aria-label="Request description" className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Description</h2>
        <Card>
          <p className="whitespace-pre-wrap wrap-break-word">
            {request.description}
          </p>
        </Card>
      </section>
      {request.proposal && (
        <section aria-label="Proposal" className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Proposal</h2>
          <Card>
            <div className="flex flex-col gap-4">
              <p className="whitespace-pre-wrap wrap-break-word">
                {request.proposal.description}
              </p>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
                <dt className="text-sm text-muted">Price</dt>
                <dd>{priceFormat.format(request.proposal.priceCents / 100)}</dd>
                <dt className="text-sm text-muted">Estimated completion</dt>
                <dd>{formatCalendarDate(request.proposal.estimatedCompletionDate)}</dd>
              </dl>
            </div>
          </Card>
        </section>
      )}
      {request.status === WorkRequestStatus.ChangeRequested && request.changeRequestNote && (
        <section aria-label="Requested changes" className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Requested Changes</h2>
          <Card>
            <p className="whitespace-pre-wrap wrap-break-word">
              {request.changeRequestNote}
            </p>
          </Card>
        </section>
      )}
      {request.status === WorkRequestStatus.Declined && request.declineReason && (
        <section aria-label="Reason for declining" className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Reason for Declining</h2>
          <Card>
            <p className="whitespace-pre-wrap wrap-break-word">
              {request.declineReason}
            </p>
          </Card>
        </section>
      )}
      <RequestActions
        role={role}
        workRequestId={request.id}
        status={request.status}
        proposal={request.proposal}
      />
      <RequestComments workRequestId={request.id} />
    </div>
  );
}
