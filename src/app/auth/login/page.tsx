import AuthForm from "@/src/components/auth/auth-form";
import { GuestSignIn } from "@/src/components/auth/guest-sign-in";
import { AuthShell } from "@/src/components/auth/auth-shell";
import { TextLink } from "@/src/components/ui/text-link";
import { getServerUser } from "@/src/lib/auth/auth-server";


export default async function Page() {
  const serverUser = await getServerUser();

  return (
    <AuthShell
      title={serverUser ? "Welcome Back" : "Sign In"}
      footer={
        !serverUser && (
          <p>
            New developer?{" "}
            <TextLink href="/developer/registration">Create an account</TextLink>
          </p>
        )
      }
    >
      <AuthForm serverUser={serverUser} />
      {!serverUser && <GuestSignIn />}
    </AuthShell>
  );
}
