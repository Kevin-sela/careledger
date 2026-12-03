"use client";

import { RoleGate } from "@/components/layout/RoleGate";
import { RegisterPatient } from "@/features/patients/register/RegisterPatient";

export default function RegisterPage() {
  return <RoleGate roles={["receptionist"]}>{(me) => <RegisterPatient me={me} />}</RoleGate>;
}
