import type { Patient } from "@/lib/types";
import { formatDateOnly, formatLongDate, formatTime, plural } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";

interface Props {
  rows: Patient[];
  day: string;
  isToday: boolean;
  now: Date;
  staffName: (id: string) => string;
}

export function ReportTable({ rows, day, isToday, now, staffName }: Props) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-6 py-5">
        <div>
          <h2 className="text-card-title text-ink">New patient register · {formatLongDate(`${day}T12:00:00Z`)}</h2>
          <p className="mt-1 text-small text-muted">00:00–{isToday ? formatTime(now) : "23:59"} GMT</p>
        </div>
        <Badge tone="info">{plural(rows.length, "record")}</Badge>
      </div>
      {rows.length === 0 ? (
        <p className="border-t border-line px-6 py-10 text-center text-body text-muted">No new registrations for this date and filter.</p>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Patient name</TH>
              <TH>Patient number</TH>
              <TH>Date of birth</TH>
              <TH>Gender</TH>
              <TH>Registered by</TH>
              <TH>Time (GMT)</TH>
            </tr>
          </THead>
          <tbody>
            {rows.map((p) => (
              <TR key={p.patientNo}>
                <TD className="font-medium text-ink">{p.fullName}</TD>
                <TD className="text-muted">{p.patientNo}</TD>
                <TD className="text-muted">{formatDateOnly(p.dateOfBirth)}</TD>
                <TD className="text-muted">{p.gender}</TD>
                <TD className="text-muted">{staffName(p.registeredBy)}</TD>
                <TD className="text-muted tabular-nums">{formatTime(p.registeredAt)}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
      )}
      <div className="flex items-center justify-between border-t border-line px-6 py-4 text-small">
        <span className="font-medium text-ink">Total new registrations: {rows.length}</span>
        <span className="text-muted">{plural(rows.length, "record")} shown</span>
      </div>
    </Card>
  );
}
