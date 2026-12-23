import Link from "next/link";
import { Card } from "@/src/components/ui/card";
import { Logo } from "@/src/components/ui/logo";

interface AuthShellProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  // links to the other sign-in pages, shown under the card
  footer?: React.ReactNode;
}

// the shared frame for signing in, registering, and resetting a password
export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-10">
      <Link href="/" aria-label="ClientDesk home" className="w-fit rounded-sm">
        <Logo />
      </Link>
      <Card>
        <div className="flex flex-col gap-6 sm:p-2">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {description && <p className="text-muted">{description}</p>}
          </div>
          {children}
        </div>
      </Card>
      {footer && <div className="text-sm text-muted">{footer}</div>}
    </main>
  );
}
