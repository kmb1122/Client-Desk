"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/src/components/auth/sign-out-button";
import { Logo } from "@/src/components/ui/logo";
import { NavLink } from "@/src/components/ui/nav-link";

interface AppNavbarProps {
  label: string;
  homeHref: string;
  links: { href: string; label: string }[];
}

export function AppNavbar({ label, homeHref, links }: AppNavbarProps) {
  const pathname = usePathname();
  // remembers the page the menu was opened on, so going to another page closes it
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const isOpen = openedOn === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape" && isOpen) {
      setOpenedOn(null);
      toggleRef.current?.focus();
    }
  }

  return (
    <header className="border-b border-border bg-surface">
      <nav
        aria-label={label}
        onKeyDown={handleKeyDown}
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 px-4 py-2 sm:px-6"
      >
        <Link
          href={homeHref}
          prefetch={false}
          aria-label="ClientDesk"
          className="rounded-sm"
        >
          <Logo />
        </Link>
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpenedOn(isOpen ? null : pathname)}
          aria-expanded={isOpen}
          aria-controls="navbar-menu"
          aria-label="Menu"
          className="-mr-2.5 inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-foreground hover:text-primary md:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6 fill-none stroke-current stroke-2"
          >
            <path
              d={isOpen ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"}
              strokeLinecap="round"
            />
          </svg>
        </button>
        {/* a menu below the logo on small screens, always visible in the bar on larger ones */}
        <div
          id="navbar-menu"
          className={`w-full flex-col pt-2 pb-2 md:flex md:w-auto md:flex-row md:items-center md:gap-8 md:py-0 ${
            isOpen ? "flex" : "hidden"
          }`}
        >
          <div className="flex flex-col gap-1 md:flex-row md:gap-6">
            {links.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                onClick={() => setOpenedOn(null)}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4 md:mt-0 md:border-t-0 md:pt-0">
            <SignOutButton />
          </div>
        </div>
      </nav>
    </header>
  );
}
