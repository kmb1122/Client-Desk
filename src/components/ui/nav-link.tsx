"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavLinkProps {
  href: string;
  onClick?: () => void;
  children: React.ReactNode;
}

export function NavLink({ href, onClick, children }: NavLinkProps) {
  const pathname = usePathname();
  const isCurrentPage = pathname === href;
  // also marks the link while viewing a page below it (e.g. one client's details)
  const isActive = isCurrentPage || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      prefetch={false}
      onClick={onClick}
      aria-current={isCurrentPage ? "page" : isActive ? "true" : undefined}
      className={`flex min-h-11 items-center border-l-2 px-3 text-sm font-medium whitespace-nowrap transition-colors md:border-b-2 md:border-l-0 md:px-0 ${
        isActive
          ? "border-accent text-foreground"
          : "border-transparent text-muted hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}
