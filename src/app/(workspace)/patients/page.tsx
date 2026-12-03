"use client";

import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { RoleGate } from "@/components/layout/RoleGate";
import { PatientSearch } from "@/features/patients/PatientSearch";

export default function PatientsPage() {
  return (
    <RoleGate roles={["receptionist", "doctor"]}>
      {(me) => (
        <Suspense fallback={<PageSkeleton stats={false} label="Loading patients…" />}>
          <PatientSearch me={me} />
        </Suspense>
      )}
    </RoleGate>
  );
}
