import { CheckCircle2 } from "lucide-react";
import type { Patient } from "@/lib/types";
import { formatDateOnly, formatDateTime, formatPhone } from "@/lib/format";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DetailItem } from "@/components/ui/Misc";

export function RegistrationSuccess({ patient, onAnother }: { patient: Patient; onAnother: () => void }) {
  return (
    <Card className="mx-auto max-w-2xl p-8">
      <CheckCircle2 aria-hidden className="size-10 text-success" strokeWidth={1.5} />
      <h1 className="mt-5 text-display text-ink">Patient registered</h1>
      <p className="mt-2 text-body text-muted">
        {patient.fullName} now has a unique patient number. Use it to find this record on every return visit.
      </p>

      <div className="mt-6 rounded-card border border-line bg-surface-muted px-5 py-4">
        <p className="text-small text-muted">Patient number</p>
        <p className="mt-1 text-title text-primary tabular-nums">{patient.patientNo}</p>
      </div>

      <dl className="mt-6 grid gap-5 sm:grid-cols-2">
        <DetailItem label="Full name">{patient.fullName}</DetailItem>
        <DetailItem label="Date of birth">{formatDateOnly(patient.dateOfBirth)}</DetailItem>
        <DetailItem label="Telephone">{formatPhone(patient.telephone)}</DetailItem>
        <DetailItem label="Registered">{formatDateTime(patient.registeredAt)}</DetailItem>
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={`/patients/${patient.patientNo}`}>Open record</ButtonLink>
        <Button variant="secondary" onClick={onAnother}>
          Register another patient
        </Button>
      </div>
    </Card>
  );
}
