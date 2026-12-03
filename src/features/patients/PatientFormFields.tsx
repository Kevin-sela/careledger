"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { RELATIONSHIPS, type PatientInput } from "@/lib/validation";
import { Field, Input, Select } from "@/components/ui/Field";
import { DateParts } from "@/components/ui/DateParts";

interface Props {
  register: UseFormRegister<PatientInput>;
  control: Control<PatientInput>;
  errors: FieldErrors<PatientInput>;
}

/** Demographic + next-of-kin fields shared by Register patient and Edit demographics. */
export function PatientFormFields({ register, control, errors }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <Field label="Full name" required error={errors.fullName?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid} {...register("fullName")} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-12">
        <Controller
          control={control}
          name="dateOfBirth"
          render={({ field }) => (
            <div className="sm:col-span-8">
              <DateParts label="Date of birth" required value={field.value} onChange={field.onChange} onBlur={field.onBlur} inputRef={field.ref} error={errors.dateOfBirth?.message} />
            </div>
          )}
        />
        <Field label="Gender" required error={errors.gender?.message} className="sm:col-span-4 sm:pt-6">
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("gender")}>
              <option value="">Select gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </Select>
          )}
        </Field>
      </div>
      <Field label="Telephone" required error={errors.telephone?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} type="tel" inputMode="tel" autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid} {...register("telephone")} />}
      </Field>
      <Field label="Residential address" required error={errors.address?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid} {...register("address")} />}
      </Field>

      <hr className="my-1 border-line" />
      <h3 className="text-card-title text-ink">Next of kin</h3>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" required error={errors.nextOfKin?.fullName?.message}>
          {({ id, describedBy, invalid }) => <Input id={id} autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid} {...register("nextOfKin.fullName")} />}
        </Field>
        <Field label="Relationship" required error={errors.nextOfKin?.relationship?.message}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("nextOfKin.relationship")}>
              <option value="">Select relationship</option>
              {RELATIONSHIPS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Next-of-kin telephone" required error={errors.nextOfKin?.telephone?.message}>
        {({ id, describedBy, invalid }) => <Input id={id} type="tel" inputMode="tel" autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid} {...register("nextOfKin.telephone")} />}
      </Field>
    </div>
  );
}

export const FIELD_LABELS: Record<string, string> = {
  fullName: "full name",
  dateOfBirth: "date of birth",
  gender: "gender",
  telephone: "telephone",
  address: "address",
  "nextOfKin.fullName": "next-of-kin name",
  "nextOfKin.relationship": "relationship",
  "nextOfKin.telephone": "next-of-kin phone",
};

export function errorKeys(errors: FieldErrors<PatientInput>): string[] {
  const keys = Object.keys(errors).filter((k) => k !== "nextOfKin" && k !== "root");
  if (errors.nextOfKin) keys.push(...Object.keys(errors.nextOfKin).filter((k) => ["fullName", "relationship", "telephone"].includes(k)).map((k) => `nextOfKin.${k}`));
  return keys;
}
