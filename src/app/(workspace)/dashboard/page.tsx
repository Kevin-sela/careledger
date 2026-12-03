"use client";

import { RoleGate } from "@/components/layout/RoleGate";
import { ReceptionDashboard } from "@/features/dashboard/ReceptionDashboard";

export default function DashboardPage() {
  return <RoleGate roles={["receptionist"]}>{(me) => <ReceptionDashboard me={me} />}</RoleGate>;
}
