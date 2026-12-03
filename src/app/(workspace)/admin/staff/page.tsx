"use client";

import { RoleGate } from "@/components/layout/RoleGate";
import { ManageStaff } from "@/features/staff/ManageStaff";

export default function StaffPage() {
  return <RoleGate roles={["administrator"]}>{(me) => <ManageStaff me={me} />}</RoleGate>;
}
