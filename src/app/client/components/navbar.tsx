import { AppNavbar } from "@/src/components/features/app-navbar";

const links = [{ href: "/client/dashboard", label: "Dashboard" }];

export function ClientNavbar() {
  return <AppNavbar label="Client" homeHref="/client/dashboard" links={links} />;
}
