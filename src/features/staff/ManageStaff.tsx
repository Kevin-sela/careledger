"use client";

import { useState } from "react";
import { Info, Search } from "lucide-react";
import type { Role, StaffAccount } from "@/lib/types";
import { ROLE_LABEL } from "@/lib/rbac";
import { useData } from "@/lib/data/store";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/Misc";
import { plural } from "@/lib/format";
import { CreateStaffForm } from "./CreateStaffForm";
import { ManageStaffPanel } from "./ManageStaffPanel";
import { PermissionsTable } from "./PermissionsTable";
import { AccessLog } from "./AccessLog";

export function ManageStaff({ me }: { me: StaffAccount }) {
  const staff = useData((s) => s.staff);
  const [q, setQ] = useState("");
  const [role, setRole] = useState<Role | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = staff.find((s) => s.id === selectedId) ?? null;

  const needle = q.trim().toLowerCase();
  const rows = staff.filter((s) => (role === "all" || s.role === role) && (!needle || s.fullName.toLowerCase().includes(needle) || s.username.includes(needle)));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Manage staff" subtitle="Create accounts, assign roles and manage access." actions={<Badge tone="outline">Administrator access</Badge>} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <Card className="p-6">
            <CardHeader title="Staff accounts" subtitle={plural(staff.length, "account")} />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search aria-hidden className="absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted" strokeWidth={1.75} />
                <label htmlFor="staff-search" className="sr-only">
                  Search name or username
                </label>
                <Input id="staff-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or username" className="h-11 pl-10" />
              </div>
              <label htmlFor="staff-role" className="sr-only">
                Filter by role
              </label>
              <Select id="staff-role" value={role} onChange={(e) => setRole(e.target.value as Role | "all")} className="sm:w-40 [&_select]:h-11">
                <option value="all">All roles</option>
                <option value="receptionist">Receptionist</option>
                <option value="doctor">Doctor</option>
                <option value="administrator">Administrator</option>
              </Select>
            </div>

            <div className="relative mt-5 overflow-x-auto">
              <table className="w-full min-w-120 text-left">
                <thead className="border-b border-line">
                  <tr className="text-micro uppercase tracking-wide text-muted">
                    <th scope="col" className="py-3 pr-4 font-medium">
                      Staff / username
                    </th>
                    <th scope="col" className="py-3 pr-4 font-medium">
                      Role
                    </th>
                    <th scope="col" className="py-3 pr-4 font-medium">
                      Status
                    </th>
                    <th scope="col" className="py-3 font-medium">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s.id} className={s.id === selectedId ? "bg-primary-soft/40" : undefined}>
                      <td className="border-b border-line py-3.5 pr-4">
                        <span className="block text-body text-ink">{s.fullName}</span>
                        <span className="text-caption text-muted">
                          {s.username}
                          {s.id === me.id && " · You"}
                        </span>
                      </td>
                      <td className="border-b border-line py-3.5 pr-4 text-body text-copy">{ROLE_LABEL[s.role]}</td>
                      <td className="border-b border-line py-3.5 pr-4">{s.status === "enabled" ? <Badge tone="success">Enabled</Badge> : <Badge tone="neutral">Disabled</Badge>}</td>
                      <td className="border-b border-line py-3.5">
                        <button type="button" onClick={() => setSelectedId(s.id)} className="text-body text-primary hover:underline">
                          {s.status === "enabled" ? "Manage" : "Review / enable"}
                          <span className="sr-only"> {s.fullName}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && <p className="py-6 text-center text-small text-muted">No staff match this search.</p>}
            </div>
            <p className="mt-5 text-small text-muted">{plural(rows.length, "account")} shown</p>
          </Card>

          <Notice icon={Info} title="Disabled accounts cannot sign in">
            Existing records stay attributed.
          </Notice>

          <PermissionsTable />
        </div>

        <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:col-span-5">
          {selected ? <ManageStaffPanel key={selected.id} me={me} account={selected} onClose={() => setSelectedId(null)} /> : <CreateStaffForm me={me} />}
          <p className="text-small text-muted">Changes apply to this account only.</p>
          <AccessLog />
        </div>
      </div>
    </div>
  );
}
