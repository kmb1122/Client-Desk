import { AppNavbar } from "@/src/components/features/app-navbar";

const links = [
  { href: "/developer/dashboard", label: "Dashboard" },
  { href: "/developer/clients", label: "Clients" },
  { href: "/developer/create-client-account", label: "Create Client Account" },
];

export function DeveloperNavbar() {
  return (
    <AppNavbar label="Developer" homeHref="/developer/dashboard" links={links} />
  );
}
