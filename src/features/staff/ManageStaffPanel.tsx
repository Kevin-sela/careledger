"use client";

import { useState } from "react";
import type { AccountStatus, Role, StaffAccount } from "@/lib/types";
import { updateStaff } from "@/lib/data/service";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Select } from "@/components/ui/Field";
import { toast } from "@/components/ui/Toast";
import { RolePreview } from "./RolePreview";

export function ManageStaffPanel({ me, account, onClose }: { me: StaffAccount; account: StaffAccount; onClose: () => void }) {
  const [role, setRole] = useState<Role>(account.role);
  const [status, setStatus] = useState<AccountStatus>(account.status);
  const [error, setError] = useState<string | null>(null);
  const isSelf = account.id === me.id;
  const dirty = role !== account.role || status !== account.status;

  function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      updateStaff(me, account.id, { role, status });
      toast(`Account updated · ${account.username}`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the account.");
    }
  }

  return (
    <Card className="p-6">
      <form onSubmit={save} noValidate>
        <CardHeader
          title={account.fullName}
          subtitle={`${account.username} · created ${formatDate(account.createdAt)}`}
          action={account.status === "enabled" ? <Badge tone="success">Enabled</Badge> : <Badge tone="neutral">Disabled</Badge>}
        />
        <div className="mt-6 flex flex-col gap-5">
          <Field label="Assigned role" required hint={isSelf ? "You can't change your own role." : undefined}>
            {({ id, describedBy }) => (
              <Select id={id} value={role} disabled={isSelf} aria-describedby={describedBy} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="receptionist">Receptionist</option>
                <option value="doctor">Doctor</option>
                <option value="administrator">Administrator</option>
              </Select>
            )}
          </Field>
          <Field label="Account status" required hint={isSelf ? "You can't disable your own account." : status === "disabled" ? "Disabled accounts cannot sign in. Existing records stay attributed." : undefined}>
            {({ id, describedBy }) => (
              <Select id={id} value={status} disabled={isSelf} aria-describedby={describedBy} onChange={(e) => setStatus(e.target.value as AccountStatus)}>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </Select>
            )}
          </Field>
          <RolePreview role={role} />
          {error && (
            <p role="alert" className="text-small text-danger">
              {error}
            </p>
          )}
        </div>
        <div className="mt-6 flex items-center justify-between gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!dirty || isSelf}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  );
}
