import Link from "next/link";
import { redirect } from "next/navigation";
import { requireDeveloperId } from "@/src/lib/access-checks/require-developer-id";
import { ClientStatusBadge } from "@/src/app/developer/components/client-status-badge";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { EmptyState } from "@/src/components/ui/empty-state";
import { PageContainer } from "@/src/components/ui/page-container";
import { PageHeader } from "@/src/components/ui/page-header";
import { getClientsForDeveloper } from "@/src/lib/data/get-clients-for-developer";

export default async function Page() {
  const developerResult = await requireDeveloperId();
  if (!developerResult.ok) {
    redirect("/auth/login");
  }

  const developerId = developerResult.data;
  const clients = await getClientsForDeveloper(developerId);

  return (
    <PageContainer>
      <PageHeader
        title="Clients"
        aside={
          <Button href="/developer/create-client-account">
            Create Client Account
          </Button>
        }
      />
      {clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          message="Clients you create will appear here."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {clients.map((client) => (
            <li key={client.authUserId}>
              <Link
                href={`/developer/clients/${client.authUserId}`}
                prefetch={false}
                className="block rounded-xl transition-shadow hover:ring-2 hover:ring-primary"
              >
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0">
                      <p className="font-medium wrap-anywhere">{client.name}</p>
                      <p className="text-sm break-all text-muted">{client.email}</p>
                    </div>
                    <ClientStatusBadge status={client.status} />
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}
