"use client";

import Link from "next/link";
import type { PatientVisit } from "@/lib/types";
import { useData } from "@/lib/data/store";
import { formatDate } from "@/lib/format";
import { Card, CardHeader } from "@/components/ui/Card";

export function EarlierVisits({ visits }: { visits: PatientVisit[] }) {
  const notes = useData((s) => s.notes);
  const staff = useData((s) => s.staff);

  return (
    <Card className="p-6">
      <CardHeader title="Earlier visits" subtitle="History" />
      {visits.length === 0 ? (
        <p className="mt-5 text-small text-muted">This is the patient&apos;s first recorded visit.</p>
      ) : (
        <ol className="mt-5 flex flex-col gap-5">
          {visits.slice(0, 5).map((v) => {
            const diagnosis = notes.filter((n) => n.visitId === v.visitId && n.diagnosis).at(-1)?.diagnosis?.replace(/\s*\(.+\)$/, "");
            return (
              <li key={v.visitId}>
                <p className="text-body font-medium text-ink">{formatDate(v.startedAt)}</p>
                <p className="mt-1 text-small text-muted">
                  {staff.find((s) => s.id === v.doctorId)?.fullName} · {diagnosis ?? v.concern}
                </p>
                <Link href={`/visits/${v.visitId}`} className="mt-1 inline-block text-small text-primary hover:underline">
                  Open<span className="sr-only"> visit {v.visitId}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
