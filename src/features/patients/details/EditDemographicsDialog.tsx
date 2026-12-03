"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Patient, StaffAccount } from "@/lib/types";
import { patientSchema, type PatientInput } from "@/lib/validation";
import { updateDemographics, ServiceError } from "@/lib/data/service";
import { formatPhone } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field, Input } from "@/components/ui/Field";
import { toast } from "@/components/ui/Toast";
import { PatientFormFields } from "../PatientFormFields";

function toInput(p: Patient): PatientInput {
  return {
    fullName: p.fullName,
    dateOfBirth: p.dateOfBirth,
    gender: p.gender,
    telephone: formatPhone(p.telephone),
    address: p.address,
    nextOfKin: { fullName: p.nextOfKin.fullName, relationship: p.nextOfKin.relationship as PatientInput["nextOfKin"]["relationship"], telephone: formatPhone(p.nextOfKin.telephone) },
  };
}

export function EditDemographicsDialog({ me, patient, open, onClose }: { me: StaffAccount; patient: Patient; open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Correct demographics" description={`${patient.patientNo} · the patient number can't be changed. Every correction is logged with your name and reason.`} className="max-w-2xl">
      {open && <EditForm me={me} patient={patient} onClose={onClose} />}
    </Dialog>
  );
}

function EditForm({ me, patient, onClose }: { me: StaffAccount; patient: Patient; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<PatientInput>({ resolver: zodResolver(patientSchema), mode: "onTouched", defaultValues: toInput(patient) });

  function onSubmit(values: PatientInput) {
    setReasonError(undefined);
    setFormError(undefined);
    try {
      const changes = updateDemographics(me, patient.patientNo, values, reason);
      toast(`Demographics updated · ${changes.length === 1 ? "1 field" : `${changes.length} fields`} logged`);
      onClose();
    } catch (e) {
      if (e instanceof ServiceError && e.field === "reason") setReasonError(e.message);
      else setFormError(e instanceof Error ? e.message : "Could not save the correction.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <div className="max-h-120 overflow-y-auto pr-1">
        <PatientFormFields register={register} control={control} errors={errors} />
      </div>
      <Field label="Reason for correction" required error={reasonError} hint="Shown in the demographic change history.">
        {({ id, describedBy, invalid }) => <Input id={id} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. patient reported a change of residence." aria-describedby={describedBy} aria-invalid={invalid} />}
      </Field>
      {formError && (
        <p role="alert" className="text-small text-danger">
          {formError}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!isDirty}>
          Save correction
        </Button>
      </div>
    </form>
  );
}
