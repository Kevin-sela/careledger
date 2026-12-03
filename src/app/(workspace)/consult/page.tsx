"use client";

import { RoleGate } from "@/components/layout/RoleGate";
import { ConsultQueue } from "@/features/visits/ConsultQueue";

export default function ConsultPage() {
  return <RoleGate roles={["doctor"]}>{(me) => <ConsultQueue me={me} />}</RoleGate>;
}
