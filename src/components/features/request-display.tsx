import { Role } from "@/src/types/role";
import { Client } from "@/src/types/client";
import { WorkRequestStatus, type WorkRequest } from "@/src/types/work-request";
import { Card } from "@/src/components/ui/card";
import { BackLink } from "@/src/components/ui/back-link";
import { Detail, DetailList } from "@/src/components/ui/detail-list";
import { PageContainer } from "@/src/components/ui/page-container";
import { PageHeader } from "@/src/components/ui/page-header";
import { Section } from "@/src/components/ui/section";
import { TextLink } from "@/src/components/ui/text-link";
import { RequestProgress } from "@/src/components/features/request-progress";
import { RequestStatusBadge } from "@/src/components/features/request-status-badge";
import { RequestActions } from "@/src/components/features/request-actions";
import { RequestPayment } from "@/src/components/features/request-payment";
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
    <PageContainer>
      <div className="flex flex-col gap-4">
        <BackLink href={dashboardLink}>Back to dashboard</BackLink>
        <PageHeader
          title={request.title}
          aside={<RequestStatusBadge status={request.status} />}
        />
      </div>
      <Card>
        <div className="flex flex-col gap-5">
          <RequestProgress status={request.status} />
          <DetailList>
            {role === Role.Developer && (
              <Detail label="Client">
                {client ? (
                  <TextLink href={`/developer/clients/${client.authUserId}`}>
                    {client.name}
                  </TextLink>
                ) : (
                  "Unknown client"
                )}
              </Detail>
            )}
            <Detail label="Submitted">
              {request.submittedAt.toLocaleDateString()}
            </Detail>
          </DetailList>
        </div>
      </Card>
      <Section title="Description" label="Request description">
        <Card>
          <p className="whitespace-pre-wrap wrap-anywhere">
            {request.description}
          </p>
        </Card>
      </Section>
      {request.proposal && (
        <Section title="Proposal">
          <Card>
            <div className="flex flex-col gap-5">
              <p className="whitespace-pre-wrap wrap-anywhere">
                {request.proposal.description}
              </p>
              <DetailList>
                <Detail label="Price">
                  {priceFormat.format(request.proposal.priceCents / 100)}
                </Detail>
                <Detail label="Estimated completion">
                  {formatCalendarDate(request.proposal.estimatedCompletionDate)}
                </Detail>
              </DetailList>
            </div>
          </Card>
        </Section>
      )}
      {request.status === WorkRequestStatus.ChangeRequested && request.changeRequestNote && (
        <Section title="Requested Changes">
          <Card>
            <p className="whitespace-pre-wrap wrap-anywhere">
              {request.changeRequestNote}
            </p>
          </Card>
        </Section>
      )}
      {request.status === WorkRequestStatus.Declined && request.declineReason && (
        <Section title="Reason for Declining">
          <Card>
            <p className="whitespace-pre-wrap wrap-anywhere">
              {request.declineReason}
            </p>
          </Card>
        </Section>
      )}
      <RequestActions
        role={role}
        workRequestId={request.id}
        status={request.status}
        proposal={request.proposal}
      />
      <RequestPayment role={role} request={request} />
      <RequestComments workRequestId={request.id} />
    </PageContainer>
  );
}
