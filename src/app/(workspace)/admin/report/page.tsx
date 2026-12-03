"use client";

import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { RoleGate } from "@/components/layout/RoleGate";
import { RegistrationReport } from "@/features/report/RegistrationReport";

export default function ReportPage() {
  return (
    <RoleGate roles={["administrator"]}>
      {() => (
        <Suspense fallback={<PageSkeleton label="Loading report…" />}>
          <RegistrationReport />
        </Suspense>
      )}
    </RoleGate>
  );
}
