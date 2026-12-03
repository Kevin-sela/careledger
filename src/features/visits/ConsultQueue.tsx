"use client";

import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import type { StaffAccount } from "@/lib/types";
import { useData } from "@/lib/data/store";
import { accraDayKey, firstName, formatDateTime, formatTime, greeting, plural } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/Misc";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";

export function ConsultQueue({ me }: { me: StaffAccount }) {
  const visits = useData((s) => s.visits);
  const patients = useData((s) => s.patients);
  const now = new Date();
  const today = accraDayKey(now);
  const patientName = (no: string) => patients.find((p) => p.patientNo === no)?.fullName ?? no;

  const open = visits.filter((v) => v.doctorId === me.id && v.status === "in-progress").sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const completedToday = visits
    .filter((v) => v.doctorId === me.id && v.status === "completed" && accraDayKey(v.startedAt) === today)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`${greeting(now)}, Dr. ${firstName(me.fullName)}`}
        subtitle={`${plural(open.length, "visit")} waiting for you · ${plural(completedToday.length, "visit")} completed today`}
        actions={
          <ButtonLink href="/patients" variant="secondary">
            Search patients
          </ButtonLink>
        }
      />

      <Card className="overflow-hidden">
        <CardHeader title="Open visits" subtitle="Assigned to you · oldest first" className="px-6 py-5" />
        {open.length === 0 ? (
          <div className="flex flex-col items-center border-t border-line px-6 py-12 text-center">
            <Stethoscope aria-hidden className="size-8 text-subtle" strokeWidth={1.5} />
            <p className="mt-4 text-body font-medium text-ink">No open visits</p>
            <p className="mt-1 text-small text-muted">Reception records visits and assigns them to a doctor. Search patients to review earlier records.</p>
          </div>
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>Patient</TH>
                <TH>Visit</TH>
                <TH>Concern</TH>
                <TH>Started</TH>
                <TH>Status</TH>
                <TH>
                  <span className="sr-only">Action</span>
                </TH>
              </tr>
            </THead>
            <tbody>
              {open.map((v) => (
                <TR key={v.visitId}>
                  <TD>
                    <span className="block font-medium text-ink">{patientName(v.patientNo)}</span>
                    <span className="text-small text-muted">{v.patientNo}</span>
                  </TD>
                  <TD className="text-muted">
                    {v.visitId}
                    <span className="block text-small">{v.type}</span>
                  </TD>
                  <TD className="text-copy">{v.concern}</TD>
                  <TD className="whitespace-nowrap text-muted">{accraDayKey(v.startedAt) === today ? formatTime(v.startedAt) : formatDateTime(v.startedAt)}</TD>
                  <TD>
                    <Badge tone="info">In progress</Badge>
                  </TD>
                  <TD>
                    <Link href={`/visits/${v.visitId}`} className="inline-flex items-center gap-1 whitespace-nowrap text-primary hover:underline">
                      Open consult <ArrowRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                    </Link>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      {completedToday.length > 0 && (
        <Card className="p-6">
          <CardHeader title="Completed today" />
          <ul className="mt-3">
            {completedToday.map((v) => (
              <li key={v.visitId} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
                <span className="text-body text-ink">
                  {formatTime(v.startedAt)} · {patientName(v.patientNo)} <span className="text-muted">· {v.concern}</span>
                </span>
                <Link href={`/visits/${v.visitId}`} className="text-small text-primary hover:underline">
                  View visit record
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
