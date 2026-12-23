import { ClientRegistrationForm } from "@/src/app/client/components/client-registration-form";
import { AuthShell } from "@/src/components/auth/auth-shell";
import { TextLink } from "@/src/components/ui/text-link";
import { getClientInvitation } from "@/src/lib/data/get-client-invitation";

type PageProps = {
  searchParams: Promise<{ uid?: string | string[]; token?: string | string[] }>;
};

export default async function Page({ searchParams }: PageProps) {
  const { uid, token } = await searchParams;
  const invitation =
    typeof uid === "string" && typeof token === "string"
      ? await getClientInvitation(uid, token)
      : null;

  if (!invitation) {
    return (
      <AuthShell
        title="Registration Link Unavailable"
        description="This link is invalid, expired, or already used. Please contact your developer for a new invitation."
        footer={
          <p>
            Already registered? <TextLink href="/auth/login">Sign in</TextLink>
          </p>
        }
      />
    );
  }

  return <ClientRegistrationForm {...invitation} />;
}
