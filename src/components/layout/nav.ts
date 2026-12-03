import { BarChart3, LayoutGrid, Search, Stethoscope, UserPlus, Users, type LucideIcon } from "lucide-react";
import type { Role } from "@/lib/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (path: string) => boolean;
}

export const NAV: Record<Role, NavItem[]> = {
  receptionist: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutGrid, match: (p) => p === "/dashboard" },
    { href: "/patients/register", label: "Register patient", icon: UserPlus, match: (p) => p === "/patients/register" },
    { href: "/patients", label: "Search patients", icon: Search, match: (p) => (p.startsWith("/patients") && p !== "/patients/register") || p.startsWith("/visits") },
  ],
  doctor: [
    { href: "/patients", label: "Search", icon: Search, match: (p) => p.startsWith("/patients") },
    { href: "/consult", label: "Consult", icon: Stethoscope, match: (p) => p.startsWith("/consult") || p.startsWith("/visits") },
  ],
  administrator: [
    { href: "/admin/staff", label: "Manage staff", icon: Users, match: (p) => p.startsWith("/admin/staff") },
    { href: "/admin/report", label: "Registration report", icon: BarChart3, match: (p) => p.startsWith("/admin/report") },
  ],
};

export function breadcrumb(path: string, role: Role): [string, string] {
  if (path === "/dashboard") return ["Patient management", "Dashboard"];
  if (path === "/patients/register") return ["Patient management", "Register patient"];
  if (path === "/patients") return [role === "doctor" ? "Patients" : "Patient management", "Search patients"];
  if (path.startsWith("/patients/")) return [role === "doctor" ? "Patients" : "Patient management", "Patient details"];
  if (path === "/consult") return ["Patients", "Consult"];
  if (path.startsWith("/visits/")) return ["Patients", role === "doctor" ? "Consult" : "Visit record"];
  if (path.startsWith("/admin/staff")) return ["Patient management", "Manage staff"];
  if (path.startsWith("/admin/report")) return ["Patient management", "Registration report"];
  if (path.startsWith("/help")) return ["Workspace", "Help & account support"];
  return ["Workspace", ""];
}
