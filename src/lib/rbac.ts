import type { Role } from "./types";

export type Permission =
  | "patients:view"
  | "patients:write"
  | "visits:record"
  | "clinical:read"
  | "clinical:write"
  | "history:view"
  | "staff:manage"
  | "reports:view";

const MATRIX: Record<Role, readonly Permission[]> = {
  receptionist: ["patients:view", "patients:write", "visits:record", "clinical:read", "history:view"],
  doctor: ["patients:view", "clinical:read", "clinical:write"],
  administrator: ["staff:manage", "reports:view"],
};

export function can(role: Role, permission: Permission): boolean {
  return MATRIX[role].includes(permission);
}

export const ROLE_LABEL: Record<Role, string> = {
  receptionist: "Receptionist",
  doctor: "Doctor",
  administrator: "Administrator",
};

export const HOME_ROUTE: Record<Role, string> = {
  receptionist: "/dashboard",
  doctor: "/consult",
  administrator: "/admin/staff",
};

/** Rows shown in the "Role permissions" table on Manage staff (DESIGN.md §7). */
export const PERMISSION_TABLE: { label: string; values: Record<Role, string> }[] = [
  { label: "Search / view demographics", values: { receptionist: "Allowed", doctor: "Allowed", administrator: "Not granted" } },
  { label: "Register / correct demographics", values: { receptionist: "Allowed", doctor: "Not granted", administrator: "Not granted" } },
  { label: "Clinical notes & diagnoses", values: { receptionist: "Read only", doctor: "Read / write", administrator: "Not granted" } },
  { label: "Demographic change history", values: { receptionist: "View", doctor: "Not granted", administrator: "Not granted" } },
  { label: "Manage staff & roles", values: { receptionist: "Not granted", doctor: "Not granted", administrator: "Allowed" } },
  { label: "Daily registration reports", values: { receptionist: "Not granted", doctor: "Not granted", administrator: "Allowed" } },
];

export const ROLE_PREVIEW: Record<Role, { granted: string[]; none: string }> = {
  receptionist: {
    granted: ["Register and search patients", "Correct demographics", "Clinical entries · Read only"],
    none: "No staff management or reports.",
  },
  doctor: {
    granted: ["Search and view patients", "Write consultation notes & diagnoses", "Add amendments"],
    none: "No registration changes, staff management or reports.",
  },
  administrator: {
    granted: ["Create and disable staff accounts", "Assign roles", "Daily registration reports"],
    none: "No access to clinical notes.",
  },
};

export class PermissionError extends Error {
  constructor(message = "You don't have permission to do this.") {
    super(message);
    this.name = "PermissionError";
  }
}
