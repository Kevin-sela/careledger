"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Clock, Download, Info, Printer, UserPlus, Users } from "lucide-react";
import { useData } from "@/lib/data/store";
import { registrationReport, toCsv } from "@/lib/selectors";
import { accraDayKey, formatDateOnly, formatDateTime, formatLongDate, formatTime, plural } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/Misc";
import { StatCard } from "@/components/ui/StatCard";
import { StaffBreakdown } from "./StaffBreakdown";
import { ReportTable } from "./ReportTable";

export function RegistrationReport() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const patients = useData((s) => s.patients);
  const staff = useData((s) => s.staff);
  const now = new Date();
  const today = accraDayKey(now);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(sp.get("date") ?? "") ? sp.get("date")! : today;
  const by = sp.get("by") ?? "all";
  const [draft, setDraft] = useState({ day, by });

  const receptionists = staff.filter((s) => s.role === "receptionist");
  const report = registrationReport(patients, staff, day, by);
  const name = (id: string) => staff.find((s) => s.id === id)?.fullName ?? "Unknown";
  const isToday = day === today;

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const u = new URLSearchParams();
    if (draft.day && draft.day !== today) u.set("date", draft.day);
    if (draft.by !== "all") u.set("by", draft.by);
    router.replace(u.size ? `${pathname}?${u}` : pathname, { scroll: false });
  }

  function exportCsv() {
    const csv = toCsv([
      ["Patient name", "Patient number", "Date of birth", "Gender", "Registered by", "Time (GMT)"],
      ...report.rows.map((p) => [p.fullName, p.patientNo, formatDateOnly(p.dateOfBirth), p.gender, name(p.registeredBy), formatTime(p.registeredAt)]),
    ]);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations-${day}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Daily registration report"
        subtitle="New registrations only"
        actions={
          <>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer aria-hidden className="text-primary" strokeWidth={1.75} /> Print
            </Button>
            <Button onClick={exportCsv} disabled={report.rows.length === 0}>
              <Download aria-hidden strokeWidth={1.75} /> Export CSV
            </Button>
          </>
        }
      />

      <Card className="flex flex-col gap-5 p-5 xl:flex-row xl:items-end xl:justify-between print:hidden">
        <form onSubmit={apply} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <Field label="Registration date">
            {({ id }) => <Input id={id} type="date" max={today} value={draft.day} onChange={(e) => setDraft((d) => ({ ...d, day: e.target.value }))} className="sm:w-52" />}
          </Field>
          <Field label="Registered by">
            {({ id }) => (
              <Select id={id} value={draft.by} onChange={(e) => setDraft((d) => ({ ...d, by: e.target.value }))} className="sm:w-64">
                <option value="all">All receptionists</option>
                {receptionists.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.fullName}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Button type="submit" className="h-12">
            Apply filters
          </Button>
        </form>
        <div className="text-small xl:text-right">
          <Badge tone="neutral" className="text-ink">
            {isToday ? "Today · day in progress" : "Closed day"}
          </Badge>
          <p className="mt-2 text-muted">{isToday ? `${formatDateTime(now)} GMT` : formatLongDate(`${day}T12:00:00Z`)}</p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="New registrations" value={report.rows.length} icon={UserPlus} caption={plural(report.rows.length, "new record")} />
        <StatCard label="Registering receptionists" value={report.breakdown.length} icon={Users} caption={`${report.breakdown.length} staff`} />
        <StatCard label="First registration" value={report.first ? formatTime(report.first.registeredAt) : "—"} icon={Clock} caption={report.first?.fullName ?? "No registrations"} />
        <StatCard label="Latest registration" value={report.latest ? formatTime(report.latest.registeredAt) : "—"} icon={Clock} caption={report.latest?.fullName ?? "No registrations"} />
      </div>

      <ReportTable rows={report.rows} day={day} isToday={isToday} now={now} staffName={name} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <StaffBreakdown breakdown={report.breakdown} className="lg:col-span-7" />
        <Notice icon={Info} tone="success" title="What this report counts" className="lg:col-span-5">
          <span className="text-success">Counts new confirmed registrations only.</span>
        </Notice>
      </div>
    </div>
  );
}
