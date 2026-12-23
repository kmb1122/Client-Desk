import Link from "next/link";
import { SignOutButton } from "@/src/components/auth/sign-out-button";
import { Logo } from "@/src/components/ui/logo";
import { NavLink } from "@/src/components/ui/nav-link";

interface AppNavbarProps {
  label: string;
  homeHref: string;
  links: { href: string; label: string }[];
}

export function AppNavbar({ label, homeHref, links }: AppNavbarProps) {
  return (
    <header className="border-b border-border bg-surface">
      <nav
        aria-label={label}
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 px-4 pt-3 sm:px-6 md:flex-nowrap md:py-2"
      >
        <Link href={homeHref} prefetch={false} aria-label="ClientDesk" className="rounded-sm">
          <Logo />
        </Link>
        {/* on small screens the links wrap onto their own row below the logo */}
        <div className="order-last flex w-full gap-6 overflow-x-auto px-0.5 pt-1 md:order-none md:ml-auto md:w-auto md:pt-0">
          {links.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </div>
        <SignOutButton />
      </nav>
    </header>
  );
}
