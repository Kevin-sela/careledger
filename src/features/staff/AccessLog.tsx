"use client";

import { useData } from "@/lib/data/store";
import { ROLE_LABEL } from "@/lib/rbac";
import { formatDateTime } from "@/lib/format";
import { Card, CardHeader } from "@/components/ui/Card";

/** Staff access audit (NFR07, TC08): every account creation, role/status change and first-sign-in password change. */
export function AccessLog() {
  const audit = useData((s) => s.audit);
  const staff = useData((s) => s.staff);
  const name = (id?: string) => staff.find((s) => s.id === id)?.fullName ?? "Unknown";
  const entries = audit
    .filter((a) => a.kind === "staff-created" || a.kind === "staff-updated")
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);

  return (
    <Card className="p-5">
      <CardHeader title="Access change log" subtitle="Latest changes to staff accounts · actor and time retained." />
      <ol className="mt-4">
        {entries.map((e) => {
          const target = staff.find((s) => s.id === e.staffId);
          return (
            <li key={e.id} className="border-b border-line py-3 last:border-b-0">
              <p className="text-small font-medium text-ink">
                {formatDateTime(e.at)} · {name(e.actorId)}
              </p>
              <p className="mt-0.5 text-small text-muted">
                {e.kind === "staff-created"
                  ? `Created ${target?.fullName ?? "account"} (${target ? ROLE_LABEL[target.role] : "—"})`
                  : `${target?.fullName ?? "Account"}: ${e.reason ?? "updated"}`}
              </p>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
