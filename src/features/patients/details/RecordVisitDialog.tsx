"use client";

import { useState } from "react";
import type { Patient, StaffAccount } from "@/lib/types";
import { useData } from "@/lib/data/store";
import { recordVisit, ServiceError } from "@/lib/data/service";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field, Input, Select } from "@/components/ui/Field";
import { toast } from "@/components/ui/Toast";

export function RecordVisitDialog({ me, patient, onClose }: { me: StaffAccount; patient: Patient; onClose: () => void }) {
  const staff = useData((s) => s.staff);
  const doctors = staff.filter((s) => s.role === "doctor" && s.status === "enabled");
  const [concern, setConcern] = useState("");
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? "");
  const [error, setError] = useState<{ field?: string; message: string } | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const visit = recordVisit(me, patient.patientNo, concern, doctorId);
      toast(`Visit recorded · ${visit.visitId}`);
      onClose();
    } catch (err) {
      setError(err instanceof ServiceError ? { field: err.field, message: err.message } : { message: "Could not record the visit." });
    }
  }

  return (
    <Dialog open onClose={onClose} title="Record visit" description={`Check in ${patient.fullName} (${patient.patientNo}) for a doctor.`}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field label="Reason for visit" required error={error?.field === "concern" ? error.message : undefined}>
          {({ id, describedBy, invalid }) => <Input id={id} value={concern} onChange={(e) => setConcern(e.target.value)} placeholder="e.g. Headache for 3 days" aria-describedby={describedBy} aria-invalid={invalid} autoFocus />}
        </Field>
        <Field label="Doctor" required error={error?.field === "doctorId" ? error.message : undefined}>
          {({ id }) => (
            <Select id={id} value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {error && !error.field && (
          <p role="alert" className="text-small text-danger">
            {error.message}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Record visit</Button>
        </div>
      </form>
    </Dialog>
  );
}
