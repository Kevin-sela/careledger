"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ClipboardList, Plus } from "lucide-react";
import type { Patient, StaffAccount } from "@/lib/types";
import { can } from "@/lib/rbac";
import { useData } from "@/lib/data/store";
import { formatDateTime, plural } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { RecordVisitDialog } from "./RecordVisitDialog";

export function VisitHistory({ me, patient }: { me: StaffAccount; patient: Patient }) {
  const allVisits = useData((s) => s.visits);
  const notes = useData((s) => s.notes);
  const staff = useData((s) => s.staff);
  const [recording, setRecording] = useState(false);

  const visits = allVisits.filter((v) => v.patientNo === patient.patientNo).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const hasOpenVisit = visits.some((v) => v.status === "in-progress");
  const readOnly = !can(me.role, "clinical:write");
  const name = (id: string) => staff.find((s) => s.id === id)?.fullName ?? "Unknown staff";

  return (
    <Card className="p-6">
      <CardHeader
        title="Visit history"
        subtitle={`${plural(visits.length, "visit")} · chronological, newest first`}
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {readOnly && <Badge tone="neutral">Clinical entries · read-only</Badge>}
            {can(me.role, "visits:record") && !hasOpenVisit && (
              <Button size="sm" variant="secondary" onClick={() => setRecording(true)}>
                <Plus aria-hidden className="text-primary" strokeWidth={1.75} /> Record visit
              </Button>
            )}
          </div>
        }
      />

      {visits.length === 0 ? (
        <p className="mt-6 rounded-card border border-dashed border-line-strong px-4 py-8 text-center text-small text-muted">No visits recorded yet.</p>
      ) : (
        <ol className="mt-4">
          {visits.map((v) => {
            const visitNotes = notes.filter((n) => n.visitId === v.visitId && !n.amends);
            return (
              <li key={v.visitId} className="flex gap-4 border-b border-line py-5 last:border-b-0">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <ClipboardList aria-hidden className="size-4.5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-body font-medium text-ink">{formatDateTime(v.startedAt)}</p>
                    {v.status === "in-progress" ? <Badge tone="info">In progress</Badge> : <Badge tone="neutral">Completed</Badge>}
                  </div>
                  <p className="mt-1 text-small text-muted">
                    {v.visitId} · {v.type} · {name(v.doctorId)}
                  </p>
                  <p className="mt-1 text-small text-copy">
                    {v.concern} · {plural(visitNotes.length, "saved clinical entry", "saved clinical entries")}
                  </p>
                  <Link href={`/visits/${v.visitId}`} className="mt-1 inline-flex items-center gap-1 text-small text-primary hover:underline">
                    {!readOnly && v.status === "in-progress" && v.doctorId === me.id ? "Open consult" : "View visit record"}
                    <ArrowRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {recording && <RecordVisitDialog me={me} patient={patient} onClose={() => setRecording(false)} />}
    </Card>
  );
}
