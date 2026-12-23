"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
}

export function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname();
  const isCurrentPage = pathname === href;
  // also marks the link while viewing a page below it (e.g. one client's details)
  const isActive = isCurrentPage || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={isCurrentPage ? "page" : isActive ? "true" : undefined}
      className={`inline-flex min-h-11 items-center border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
        isActive
          ? "border-accent text-foreground"
          : "border-transparent text-muted hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}
