"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import type { StaffAccount } from "@/lib/types";
import { staffSchema, type StaffInput } from "@/lib/validation";
import { createStaff, ServiceError } from "@/lib/data/service";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { toast } from "@/components/ui/Toast";
import { RolePreview } from "./RolePreview";

const EMPTY: StaffInput = { fullName: "", username: "", role: "receptionist", status: "enabled", password: "", mustChangePassword: true };

export function CreateStaffForm({ me }: { me: StaffAccount }) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<StaffInput>({ resolver: zodResolver(staffSchema), mode: "onTouched", defaultValues: EMPTY });
  const role = useWatch({ control, name: "role" });

  async function onSubmit(values: StaffInput) {
    try {
      const account = await createStaff(me, values);
      toast(`Account created · ${account.username}`);
      reset(EMPTY);
    } catch (e) {
      if (e instanceof ServiceError && e.field === "username") setError("username", { message: e.message });
      else setError("root", { message: e instanceof Error ? e.message : "Could not create the account." });
    }
  }

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardHeader title="Create staff account" subtitle={isDirty ? "New account · not yet saved" : "New account"} action={isDirty && <Badge tone="outline">Draft</Badge>} />
        <div className="mt-6 flex flex-col gap-5">
          <Field label="Full name" required error={errors.fullName?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid} {...register("fullName")} />}
          </Field>
          <Field label="Username" required error={errors.username?.message} hint="Must be unique.">
            {({ id, describedBy, invalid }) => <Input id={id} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="firstname.lastname" aria-describedby={describedBy} aria-invalid={invalid} {...register("username")} />}
          </Field>
          <Field label="Assigned role" required>
            {({ id }) => (
              <Select id={id} {...register("role")}>
                <option value="receptionist">Receptionist</option>
                <option value="doctor">Doctor</option>
                <option value="administrator">Administrator</option>
              </Select>
            )}
          </Field>
          <Field label="Account status" required>
            {({ id }) => (
              <Select id={id} {...register("status")}>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </Select>
            )}
          </Field>
          <Field label="Temporary password" required error={errors.password?.message} hint="Share securely.">
            {({ id, describedBy, invalid }) => <Input id={id} type="password" autoComplete="new-password" aria-describedby={describedBy} aria-invalid={invalid} {...register("password")} />}
          </Field>
          <label className="flex items-center gap-2.5 text-small text-ink">
            <Checkbox {...register("mustChangePassword")} />
            Require a new password at first sign-in
          </label>
          <RolePreview role={role} />
          {errors.root && (
            <p role="alert" className="text-small text-danger">
              {errors.root.message}
            </p>
          )}
        </div>
        <div className="mt-6 flex items-center justify-between gap-3">
          <Button variant="secondary" disabled={!isDirty} onClick={() => reset(EMPTY)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <UserPlus aria-hidden strokeWidth={1.75} /> Create account
          </Button>
        </div>
      </form>
    </Card>
  );
}
