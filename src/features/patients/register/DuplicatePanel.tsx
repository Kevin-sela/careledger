import Link from "next/link";
import { forwardRef } from "react";
import { AlertTriangle, CheckCircle2, FolderOpen, ShieldCheck, UserPlus } from "lucide-react";
import type { DuplicateMatch } from "@/lib/duplicates";
import { formatDate, formatDateOnly, formatPhone } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface Props {
  matches: DuplicateMatch[];
  enteredDob: string;
  checked: boolean;
  reviewed: boolean;
  highlight: boolean;
  onDifferent: (v: boolean) => void;
  onUseExisting: (patientNo: string) => void;
}

/**
 * FR04 duplicate review. After the pilot walkthrough the two outcomes are asked as one plain question
 * ("Is this the same person?") with two answers, instead of a button + checkbox.
 */
export const DuplicatePanel = forwardRef<HTMLDivElement, Props>(function DuplicatePanel({ matches, enteredDob, checked, reviewed, highlight, onDifferent, onUseExisting }, ref) {
  if (!checked) {
    return (
      <Card className="p-5">
        <p className="text-body font-medium text-ink">Duplicate check</p>
        <p className="mt-1 text-small text-muted">Enter the name, date of birth and telephone. Possible existing records appear here before you register.</p>
      </Card>
    );
  }

  if (matches.length === 0) {
    return (
      <Card className="flex gap-3 p-5" role="status">
        <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-success" strokeWidth={1.75} />
        <div>
          <p className="text-body font-medium text-ink">No possible existing records</p>
          <p className="mt-1 text-small text-muted">No patient matches this name, date of birth or telephone.</p>
        </div>
      </Card>
    );
  }

  const single = matches.length === 1;
  return (
    <div ref={ref} tabIndex={-1} className="flex scroll-mt-6 flex-col gap-4 rounded-card outline-none">
      <Card className={highlight && !reviewed ? "flex gap-3 border-primary bg-primary-soft p-4" : "flex gap-3 bg-surface-muted p-4"} role="alert">
        <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-ink" strokeWidth={1.75} />
        <div>
          <p className="text-body font-medium text-ink">{single ? "1 possible existing record" : `${matches.length} possible existing records`}</p>
          <p className="mt-0.5 text-small text-copy">
            <strong className="font-medium text-ink">{single ? "Is this the same person?" : "Is the patient one of these people?"}</strong> Verify identity with the patient, then answer below.
          </p>
        </div>
      </Card>

      {matches.map(({ patient, signals }) => {
        const name = signals.find((s) => s.field === "name")!;
        const phone = signals.find((s) => s.field === "telephone")!;
        const dob = signals.find((s) => s.field === "dateOfBirth")!;
        return (
          <Card key={patient.patientNo} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-card-title text-ink">Compare possible match</h2>
              <Badge tone="outline">Review required</Badge>
            </div>
            <p className="mt-5 text-title text-ink">{patient.fullName}</p>
            <Link href={`/patients/${patient.patientNo}`} target="_blank" className="mt-1 inline-block text-body text-primary hover:underline">
              {patient.patientNo}
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
            <p className="mt-1 text-small text-muted">Registered {formatDate(patient.registeredAt)}</p>

            <dl className="mt-5 flex flex-col gap-4 text-body">
              <div>
                <dt className="text-small text-muted">Name · {name.label}</dt>
                <dd className="mt-1 font-medium text-ink">{patient.fullName}</dd>
              </div>
              {dob.same ? (
                <div>
                  <dt className="text-small text-muted">Date of birth · same date</dt>
                  <dd className="mt-1 font-medium text-ink">{formatDateOnly(patient.dateOfBirth)}</dd>
                </div>
              ) : (
                <div className="rounded-control border border-line bg-surface-muted px-3 py-3 text-small">
                  <dt className="font-medium text-ink">Date of birth differs</dt>
                  <dd className="mt-1 text-copy">Existing: {formatDateOnly(patient.dateOfBirth)}</dd>
                  <dd className="text-copy">Entered: {/^\d{4}-\d{2}-\d{2}$/.test(enteredDob) ? formatDateOnly(enteredDob) : "—"}</dd>
                </div>
              )}
              <div>
                <dt className="text-small text-muted">Telephone · {phone.label}</dt>
                <dd className="mt-1 font-medium text-ink">{formatPhone(patient.telephone)}</dd>
              </div>
              <div>
                <dt className="text-small text-muted">Existing address</dt>
                <dd className="mt-1 font-medium text-ink">{patient.address}</dd>
              </div>
            </dl>

            <Button variant="secondary" className="mt-5" onClick={() => onUseExisting(patient.patientNo)}>
              <FolderOpen aria-hidden className="text-primary" strokeWidth={1.75} /> Yes, same person · use this record
            </Button>
            <p className="mt-2 text-caption text-muted">Opens the existing record. The details you typed here are not saved.</p>
          </Card>
        );
      })}

      {reviewed ? (
        <Card className="flex gap-3 border-success bg-success-soft p-4" role="status">
          <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-success" strokeWidth={1.75} />
          <div className="text-small">
            <p className="font-medium text-success">You confirmed this is a different person.</p>
            <p className="mt-0.5 text-copy">You can now confirm the registration.</p>
            <button type="button" onClick={() => onDifferent(false)} className="mt-1 text-primary hover:underline">
              Undo
            </button>
          </div>
        </Card>
      ) : (
        <Card className="p-4">
          <Button variant="secondary" className="w-full" onClick={() => onDifferent(true)}>
            <UserPlus aria-hidden className="text-primary" strokeWidth={1.75} /> No, {single ? "this is" : "none of these is"} the same person
          </Button>
          <p className="mt-2 text-caption text-muted">I reviewed the possible match{single ? "" : "es"} and confirmed this is a different person. Shared phone numbers do not confirm identity.</p>
        </Card>
      )}
    </div>
  );
});
