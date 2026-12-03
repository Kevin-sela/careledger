"use client";

import type { DemographicField, Patient } from "@/lib/types";
import { useData } from "@/lib/data/store";
import { formatDateOnly, formatDateTime, formatPhone } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";

const LABEL: Record<DemographicField, string> = {
  fullName: "Name",
  dateOfBirth: "Date of birth",
  gender: "Gender",
  telephone: "Telephone",
  address: "Address",
  nextOfKin: "Next of kin",
};

function show(field: DemographicField, value: string) {
  if (field === "telephone") return formatPhone(value);
  if (field === "dateOfBirth") return formatDateOnly(value);
  if (field === "nextOfKin") return value.replace(/\+233\d{9}/, (m) => formatPhone(m));
  return value;
}

export function ChangeHistory({ patient }: { patient: Patient }) {
  const audit = useData((s) => s.audit);
  const staff = useData((s) => s.staff);
  const name = (id: string) => staff.find((s) => s.id === id)?.fullName ?? "Unknown staff";
  const entries = audit.filter((a) => a.patientNo === patient.patientNo && a.kind === "patient-updated").sort((a, b) => b.at.localeCompare(a.at));
  const created = audit.find((a) => a.patientNo === patient.patientNo && a.kind === "patient-created");

  return (
    <Card className="p-6">
      <CardHeader title="Demographic change history" subtitle="Registration audit · actor, time and changed fields are retained." />
      {entries.length === 0 && <p className="mt-5 text-small text-muted">No corrections since registration.</p>}
      <ol className="mt-2">
        {entries.map((e) => {
          const changes = e.changes ?? [];
          const tag = changes.length === 1 ? `${LABEL[changes[0]!.field]} updated` : `${changes.length} fields updated`;
          return (
            <li key={e.id} className="border-b border-line py-5 last:border-b-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="text-small font-medium text-ink">
                  {formatDateTime(e.at)} · {name(e.actorId)}
                </p>
                <Badge tone="neutral">{tag}</Badge>
              </div>
              <ul className="mt-3 flex flex-col gap-1 text-small text-muted">
                {changes.map((c) => (
                  <li key={c.field}>
                    {changes.length > 1 && <span className="text-copy">{LABEL[c.field]}: </span>}
                    {show(c.field, c.from)} → {show(c.field, c.to)}
                  </li>
                ))}
              </ul>
              {e.reason && <p className="mt-2 text-small text-ink">Reason: {e.reason}</p>}
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-caption text-muted">
        Record created {formatDateTime(patient.registeredAt)} · {name(created?.actorId ?? patient.registeredBy)}
      </p>
    </Card>
  );
}
