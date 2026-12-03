import { PERMISSION_TABLE } from "@/lib/rbac";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Card, CardHeader } from "@/components/ui/Card";

const ROLES: Role[] = ["receptionist", "doctor", "administrator"];

function tone(v: string) {
  if (v === "Allowed" || v === "Read / write") return "text-success";
  if (v === "Not granted") return "text-muted";
  return "text-copy";
}

export function PermissionsTable() {
  return (
    <Card className="p-5">
      <CardHeader title="Role permissions" subtitle="Permissions are role-based." />
      <div className="relative mt-5 overflow-x-auto">
        <table className="w-full min-w-120 text-left">
          <thead className="bg-surface-muted">
            <tr className="text-micro uppercase tracking-wide text-muted">
              <th scope="col" className="px-4 py-3 font-medium">
                Permission
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Receptionist
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Doctor
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Administrator
              </th>
            </tr>
          </thead>
          <tbody>
            {PERMISSION_TABLE.map((row) => (
              <tr key={row.label} className="border-b border-line">
                <th scope="row" className="px-4 py-3 text-small font-normal text-ink">
                  {row.label}
                </th>
                {ROLES.map((r) => (
                  <td key={r} className={cn("px-4 py-3 text-small", tone(row.values[r]))}>
                    {row.values[r]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
