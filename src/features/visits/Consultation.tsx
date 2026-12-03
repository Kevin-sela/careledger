"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Info } from "lucide-react";
import type { StaffAccount } from "@/lib/types";
import { can } from "@/lib/rbac";
import { useData } from "@/lib/data/store";
import { completeVisit, ServiceError } from "@/lib/data/service";
import { formatDate, formatDateOnly, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { DetailItem, PageHeader } from "@/components/ui/Misc";
import { Notice } from "@/components/ui/Notice";
import { toast } from "@/components/ui/Toast";
import { NoteForm } from "./NoteForm";
import { SavedNotes } from "./SavedNotes";
import { EarlierVisits } from "./EarlierVisits";

export function Consultation({ me, visitId }: { me: StaffAccount; visitId: string }) {
  const router = useRouter();
  const visit = useData((s) => s.visits.find((v) => v.visitId === visitId));
  const patients = useData((s) => s.patients);
  const visits = useData((s) => s.visits);
  const notes = useData((s) => s.notes);
  const staff = useData((s) => s.staff);
  const [noteKey, setNoteKey] = useState(0);

  if (!visit) {
    return (
      <Card className="mx-auto max-w-lg px-6 py-10 text-center">
        <h1 className="text-title text-ink">Visit not found</h1>
        <p className="mt-2 text-body text-muted">No visit has the number {visitId}.</p>
        <ButtonLink href={me.role === "doctor" ? "/consult" : "/patients"} className="mt-6">
          Go back
        </ButtonLink>
      </Card>
    );
  }

  const patient = patients.find((p) => p.patientNo === visit.patientNo);
  const doctor = staff.find((s) => s.id === visit.doctorId);
  const canWrite = can(me.role, "clinical:write") && visit.doctorId === me.id && visit.status === "in-progress";
  const previous = visits.filter((v) => v.patientNo === visit.patientNo && v.visitId !== visit.visitId && v.startedAt < visit.startedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const lastPrev = previous[0];
  const lastPrevDiagnosis = lastPrev && notes.filter((n) => n.visitId === lastPrev.visitId && n.diagnosis).at(-1)?.diagnosis;

  function complete() {
    try {
      completeVisit(me, visit!.visitId);
      toast(`Visit completed · ${visit!.visitId}`);
    } catch (e) {
      toast(e instanceof ServiceError ? e.message : "Could not complete the visit.", "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={me.role === "doctor" ? "Consult" : "Visit record"}
        subtitle={`${visit.visitId} · ${formatDate(visit.startedAt)}`}
        actions={
          <>
            {canWrite && (
              <Button variant="secondary" onClick={complete}>
                <CheckCircle2 aria-hidden className="text-success" strokeWidth={1.75} /> Complete visit
              </Button>
            )}
            <Button variant="secondary" onClick={() => (window.history.length > 1 ? router.back() : router.push(`/patients/${visit.patientNo}`))}>
              <ArrowLeft aria-hidden className="text-primary" strokeWidth={1.75} /> Back
            </Button>
          </>
        }
      />

      <Card className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-3">
          <h2 className="text-title text-ink">{patient?.fullName ?? "Unknown patient"}</h2>
          <Link href={`/patients/${visit.patientNo}`} className="mt-1 inline-block text-body text-primary hover:underline">
            {visit.patientNo}
          </Link>
        </div>
        <dl className="contents">
          <DetailItem label="Born" className="lg:col-span-3">
            {patient ? `${formatDateOnly(patient.dateOfBirth)} · ${patient.gender}` : "—"}
          </DetailItem>
          <DetailItem label="Started" className="lg:col-span-2">
            {formatDateTime(visit.startedAt)}
          </DetailItem>
          <DetailItem label="Doctor" className="lg:col-span-2">
            {doctor?.fullName ?? "—"}
          </DetailItem>
        </dl>
        <div className="lg:col-span-2 lg:text-right">{visit.status === "in-progress" ? <Badge tone="info">In progress</Badge> : <Badge tone="neutral">Completed</Badge>}</div>
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Card className="p-6">
            <CardHeader title="Visit details" />
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <DetailItem label="Concern">{visit.concern}</DetailItem>
              <DetailItem label="Type">{visit.type === "First visit" ? "First consultation" : "Returning consultation"}</DetailItem>
              <div className="sm:col-span-2">
                <dt className="text-small text-muted">
                  History
                  {lastPrev && (
                    <>
                      {" · "}
                      <Link href={`/visits/${lastPrev.visitId}`} className="text-primary hover:underline">
                        {formatDate(lastPrev.startedAt)}
                      </Link>
                    </>
                  )}
                </dt>
                <dd className="mt-1 text-body font-medium text-ink">{lastPrev ? `${lastPrev.concern}${lastPrevDiagnosis ? ` · ${lastPrevDiagnosis}` : ""}` : "No earlier visits recorded."}</dd>
              </div>
            </dl>
          </Card>

          {canWrite ? (
            <NoteForm key={noteKey} me={me} visitId={visit.visitId} onSaved={() => setNoteKey((k) => k + 1)} />
          ) : (
            <Notice icon={Info} title={me.role === "doctor" ? "Read-only visit" : "Clinical entries · read-only"}>
              {me.role === "doctor"
                ? visit.status === "completed"
                  ? "This visit is completed. Add amendments to your own notes from Saved notes."
                  : "Only the assigned doctor can write notes for this visit."
                : "Reception can view clinical entries but not change them."}
            </Notice>
          )}

          <Notice icon={Info} tone="info" title="Clinical access">
            Demographics: reception only.
          </Notice>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <SavedNotes me={me} visitId={visit.visitId} />
          <EarlierVisits visits={previous} />
        </div>
      </div>
    </div>
  );
}
