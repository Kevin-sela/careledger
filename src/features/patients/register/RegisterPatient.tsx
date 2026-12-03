"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Patient, StaffAccount } from "@/lib/types";
import { patientSchema, normalizePhone, type PatientInput } from "@/lib/validation";
import { checkDuplicates, registerPatient, ServiceError } from "@/lib/data/service";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { PageHeader, Stepper, type Step } from "@/components/ui/Misc";
import { toast } from "@/components/ui/Toast";
import { PatientFormFields, FIELD_LABELS, errorKeys } from "../PatientFormFields";
import { DuplicatePanel } from "./DuplicatePanel";
import { RegistrationSuccess } from "./RegistrationSuccess";

const EMPTY: PatientInput = {
  fullName: "",
  dateOfBirth: "",
  gender: "" as PatientInput["gender"],
  telephone: "+233 ",
  address: "",
  nextOfKin: { fullName: "", relationship: "" as PatientInput["nextOfKin"]["relationship"], telephone: "+233 " },
};

export function RegisterPatient({ me }: { me: StaffAccount }) {
  const router = useRouter();
  const [created, setCreated] = useState<Patient | null>(null);
  const [reviewedKey, setReviewedKey] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [highlight, setHighlight] = useState(false);
  const [openExisting, setOpenExisting] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [focusRequest, setFocusRequest] = useState(0);

  useEffect(() => {
    if (!focusRequest) return;
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    panelRef.current?.focus({ preventScroll: true });
  }, [focusRequest]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid, isDirty, isSubmitting },
  } = useForm<PatientInput>({ resolver: zodResolver(patientSchema), mode: "onTouched", defaultValues: EMPTY });

  const [fullName, dateOfBirth, telephone] = useWatch({ control, name: ["fullName", "dateOfBirth", "telephone"] });
  const probe = { fullName, dateOfBirth, telephone };
  const checked = probe.fullName.trim().length >= 3 && (probe.dateOfBirth !== "" || normalizePhone(probe.telephone) !== null);
  const matches = checked ? checkDuplicates(me, probe) : [];
  const matchKey = matches.map((m) => m.patient.patientNo).join(",");
  const reviewed = matches.length > 0 && reviewedKey === matchKey;
  const needsReview = matches.length > 0 && !reviewed;

  const problems = errorKeys(errors);
  const steps: Step[] = [
    { label: "Patient details", state: isValid ? "done" : "current" },
    { label: "Review possible matches", state: !isValid ? "todo" : needsReview ? "current" : "done" },
    { label: "Confirm registration", state: isValid && !needsReview ? "current" : "todo" },
  ];

  const REVIEW = "answer “Is this the same person?”";
  let status: string;
  if (problems.length) status = `Fix the ${problems.map((k) => FIELD_LABELS[k]).join(", ")}${needsReview ? ` and ${REVIEW}` : ""}.`;
  else if (!isValid) status = needsReview ? `Complete the patient details and ${REVIEW}.` : "Complete the patient details.";
  else if (needsReview) status = `Before registering, ${REVIEW} on the right.`;
  else status = "Ready to register. A patient number is issued on confirmation.";
  const ready = isValid && !needsReview;

  function onSubmit(values: PatientInput) {
    setSubmitError(null);
    if (needsReview) {
      setHighlight(true);
      setFocusRequest((n) => n + 1);
      return;
    }
    try {
      const patient = registerPatient(me, values, reviewed ? matches.map((m) => m.patient.patientNo) : []);
      setCreated(patient);
      toast(`Patient registered · ${patient.patientNo}`);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setSubmitError(e instanceof ServiceError ? e.message : "Registration failed. Try again.");
    }
  }

  if (created) {
    return (
      <RegistrationSuccess
        patient={created}
        onAnother={() => {
          reset(EMPTY);
          setReviewedKey(null);
          setHighlight(false);
          setCreated(null);
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <PageHeader title="Register patient" subtitle="Check for existing records before creating a new patient." actions={isDirty && <Badge tone="outline">Unsaved</Badge>} />
      <Stepper steps={steps} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <h2 className="mb-5 text-card-title text-ink">Patient details</h2>
          <PatientFormFields register={register} control={control} errors={errors} />
        </Card>
        <div className="lg:col-span-5">
          <DuplicatePanel
            ref={panelRef}
            matches={matches}
            enteredDob={probe.dateOfBirth}
            checked={checked}
            reviewed={reviewed}
            highlight={highlight}
            onDifferent={(v) => setReviewedKey(v ? matchKey : null)}
            onUseExisting={(no) => (isDirty ? setOpenExisting(no) : router.push(`/patients/${no}`))}
          />
        </div>
      </div>

      <Card className="sticky bottom-4 z-10 flex flex-col gap-4 p-4 shadow-pop sm:flex-row sm:items-center sm:justify-between lg:static lg:shadow-none">
        <p className="text-body font-medium text-ink">Registration not yet saved</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <p id="register-status" aria-live="polite" className={ready ? "text-small text-success sm:text-right" : "text-small text-danger sm:max-w-sm sm:text-right"}>
            {submitError ?? status}
          </p>
          <Button variant="secondary" onClick={() => (isDirty ? setConfirmCancel(true) : router.push("/dashboard"))}>
            Cancel registration
          </Button>
          <Button type="submit" disabled={isSubmitting} aria-describedby="register-status" className={ready ? undefined : "bg-primary/60 hover:bg-primary/70"}>
            Confirm &amp; register
          </Button>
        </div>
      </Card>

      <Dialog open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Discard this registration?" description="The details you entered will not be saved.">
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirmCancel(false)}>
            Keep editing
          </Button>
          <Button variant="danger" onClick={() => router.push("/dashboard")}>
            Discard registration
          </Button>
        </div>
      </Dialog>
      <Dialog open={openExisting !== null} onClose={() => setOpenExisting(null)} title="Open the existing record?" description="The details you typed for this registration will not be saved. No new patient is created.">
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setOpenExisting(null)}>
            Keep editing
          </Button>
          <Button onClick={() => router.push(`/patients/${openExisting}`)}>Open {openExisting}</Button>
        </div>
      </Dialog>
    </form>
  );
}
