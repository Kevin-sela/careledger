"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import type { StaffAccount } from "@/lib/types";
import { changePassword, signOut, ServiceError } from "@/lib/data/service";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";

/** Shown after signing in with a temporary password. The workspace stays locked until a new password is set. */
export function SetNewPassword({ me, onDone }: { me: StaffAccount; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<{ field: "password" | "confirm"; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError({ field: "confirm", message: "Passwords don't match." });
    setBusy(true);
    try {
      await changePassword(me, password);
      onDone();
    } catch (err) {
      setError({ field: "password", message: err instanceof ServiceError ? err.message : "Could not change the password." });
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="flex size-12 items-center justify-center rounded-card bg-neutral-soft text-primary">
        <KeyRound aria-hidden className="size-6" strokeWidth={1.75} />
      </span>
      <h1 className="mt-6 text-display text-ink">Set a new password</h1>
      <p className="mt-3 text-body text-muted">
        {me.fullName}, your administrator gave you a temporary password. Choose your own before opening the workspace.
      </p>
      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
        <Field label="New password" required error={error?.field === "password" ? error.message : undefined} hint="At least 10 characters.">
          {({ id, describedBy, invalid }) => <Input id={id} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} />}
        </Field>
        <Field label="Confirm new password" required error={error?.field === "confirm" ? error.message : undefined}>
          {({ id, describedBy, invalid }) => <Input id={id} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} />}
        </Field>
        <Button type="submit" disabled={busy} className="h-12">
          Save password and continue
        </Button>
        <Button variant="ghost" onClick={signOut}>
          Cancel and sign out
        </Button>
      </form>
    </div>
  );
}
