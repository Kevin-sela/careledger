"use client";

import { use } from "react";
import { RoleGate } from "@/components/layout/RoleGate";
import { Consultation } from "@/features/visits/Consultation";

export default function VisitPage({ params }: { params: Promise<{ visitId: string }> }) {
  const { visitId } = use(params);
  return <RoleGate roles={["doctor", "receptionist"]}>{(me) => <Consultation me={me} visitId={decodeURIComponent(visitId)} />}</RoleGate>;
}
