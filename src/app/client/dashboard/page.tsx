import { redirect } from "next/navigation";
import { EmptyState } from "@/src/components/ui/empty-state";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { PageContainer } from "@/src/components/ui/page-container";
import { PageHeader } from "@/src/components/ui/page-header";
import { Section } from "@/src/components/ui/section";
import WorkRequestButton from "@/src/app/client/components/work-request-button";
import { requireClientId } from "@/src/lib/access-checks/require-client-id";
import { getClientWorkRequests } from "@/src/lib/data/get-client-work-requests";
import type { WorkRequest } from "@/src/types/work-request";
import { getUserContact } from "@/src/lib/data/get-user-contact";
import { Role } from "@/src/types/role";
import { UserContact } from "@/src/types/user-contact";
import WorkRequestAccordion from "@/src/app/client/components/work-request-accordion";
import { getClientsDeveloperId } from "@/src/lib/data/get-clients-developer-id";

export default async function Page() {
  let clientId: string;
  try {
    const result = await requireClientId();
    if (result.ok) {
      clientId = result.data;
    } else {
      console.error("Client ID requirement failed:", result.error);
      redirect("/auth/login");
    }
  } catch (error) {
    console.error("Failed to require client ID:", error);
    redirect("/auth/login");
  }

  let clientContact: UserContact | null = null;
  try {
    const result = await getUserContact(clientId, Role.Client);
    if (result.ok) {
      clientContact = result.data;
    } else {
      console.error("Failed to get client contact:", result.error);
    }
  } catch (error) {
    console.error("Failed to get client contact:", error);
  }

  // stays null if the requests couldn't be loaded
  let workRequests: (WorkRequest & { id: string })[] | null = null;
  try {
    const result = await getClientWorkRequests(clientId);
    if (result.ok) {
      workRequests = [...result.data].sort(
        (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime(),
      );
    } else {
      console.error("Failed to get client work requests:", result.error);
    }
  } catch (error) {
    console.error("Failed to get client work requests:", error);
  }

  let developerName: string | undefined = undefined;
  try {
    const developerResult = await getClientsDeveloperId(clientId);
    if (!developerResult.ok) {
      console.error("Failed to get developer ID:", developerResult.error);
    } else if (!developerResult.data) {
      console.error("No developer is assigned to this client");
    } else {
      const result = await getUserContact(developerResult.data, Role.Developer);
      if (result.ok) {
        developerName = result.data.name;
      } else {
        console.error("Failed to get developer information:", result.error);
      }
    }
  } catch (error) {
    console.error("Failed to get developer contact:", error);
  }

  return (
    <PageContainer>
      <PageHeader
        title="Client Dashboard"
        description={`Welcome, ${clientContact?.name ?? "Client"}`}
      />

      <WorkRequestButton />

      <Section
        title="Your Work Requests"
        aside={
          developerName && (
            <p className="text-sm text-muted">
              Developer:{" "}
              <span className="font-medium text-foreground">{developerName}</span>
            </p>
          )
        }
      >
        {workRequests === null ? (
          <ErrorMessage message="We couldn't load your requests. Please refresh the page." />
        ) : workRequests.length === 0 ? (
          <EmptyState
            title="No requests yet"
            message="Requests you submit will appear here."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {workRequests.map((request) => (
              <li key={request.id}>
                <WorkRequestAccordion
                  request={{
                    id: request.id,
                    title: request.title,
                    description: request.description,
                    status: request.status,
                    submittedAt: request.submittedAt.toISOString(),
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </PageContainer>
  );
}
