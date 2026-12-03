"use client";

import { use } from "react";
import { RoleGate } from "@/components/layout/RoleGate";
import { PatientDetails } from "@/features/patients/details/PatientDetails";

export default function PatientPage({ params }: { params: Promise<{ patientNo: string }> }) {
  const { patientNo } = use(params);
  return <RoleGate roles={["receptionist", "doctor"]}>{(me) => <PatientDetails me={me} patientNo={decodeURIComponent(patientNo)} />}</RoleGate>;
}
