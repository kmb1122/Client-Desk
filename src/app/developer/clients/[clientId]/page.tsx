import { notFound, redirect } from "next/navigation";
import { ClientStatusBadge } from "@/src/app/developer/components/client-status-badge";
import { BackLink } from "@/src/components/ui/back-link";
import { Card } from "@/src/components/ui/card";
import { Detail, DetailList } from "@/src/components/ui/detail-list";
import { requireDeveloperId } from "@/src/lib/access-checks/require-developer-id";
import { getClientForDeveloper } from "@/src/lib/data/get-client-for-developer";
import { getClientRequestsForDeveloper as getClientRequestsForDeveloper } from "@/src/lib/data/get-client-requests-for-developer";
import { RequestCard } from "@/src/components/features/request-card";
import { EmptyState } from "@/src/components/ui/empty-state";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { PageContainer } from "@/src/components/ui/page-container";
import { PageHeader } from "@/src/components/ui/page-header";
import { Section } from "@/src/components/ui/section";

export default async function Page({
  params,
}: {
  params: { clientId: string };
}) {
  const { clientId } = await params;

  const developerResult = await requireDeveloperId();
  if (!developerResult.ok) {
    redirect("/auth/login");
  }

  // null when the client doesn't exist or belongs to another developer
  const client = await getClientForDeveloper(clientId, developerResult.data);
  if (!client) {
    notFound();
  }

  const requestsResult = await getClientRequestsForDeveloper(developerResult.data, clientId);
  const requests = requestsResult.ok
    ? [...requestsResult.data].sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime())
    : [];

  return (
    <PageContainer>
      <div className="flex flex-col gap-4">
        <BackLink href="/developer/clients">Back to clients</BackLink>
        <PageHeader
          title={client.name}
          aside={<ClientStatusBadge status={client.status} />}
        />
      </div>
      <Card>
        <DetailList>
          <Detail label="Email">{client.email}</Detail>
          <Detail label="Added">{client.createdAt.toLocaleDateString()}</Detail>
        </DetailList>
      </Card>
      <Section title="Requests">
        {!requestsResult.ok ? (
          <ErrorMessage message="We couldn't load this client's requests. Please refresh the page." />
        ) : requests.length === 0 ? (
          <EmptyState
            title="No requests yet"
            message="Requests from this client will appear here."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((request) => (
              <li key={request.id}>
                <RequestCard request={request} />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </PageContainer>
  );
}
