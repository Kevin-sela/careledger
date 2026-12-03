"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Pencil, ShieldCheck } from "lucide-react";
import type { StaffAccount } from "@/lib/types";
import { can } from "@/lib/rbac";
import { useData } from "@/lib/data/store";
import { ageFrom, formatDate, formatDateOnly, formatPhone } from "@/lib/format";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Avatar, DetailItem, PageHeader } from "@/components/ui/Misc";
import { VisitHistory } from "./VisitHistory";
import { ChangeHistory } from "./ChangeHistory";
import { EditDemographicsDialog } from "./EditDemographicsDialog";

export function PatientDetails({ me, patientNo }: { me: StaffAccount; patientNo: string }) {
  const router = useRouter();
  const patient = useData((s) => s.patients.find((p) => p.patientNo === patientNo));
  const [editing, setEditing] = useState(false);
  const canEdit = can(me.role, "patients:write");

  if (!patient) {
    return (
      <Card className="mx-auto max-w-lg px-6 py-10 text-center">
        <h1 className="text-title text-ink">Patient record not found</h1>
        <p className="mt-2 text-body text-muted">No patient has the number {patientNo}. Check the number and search again.</p>
        <ButtonLink href="/patients" className="mt-6">
          Search patients
        </ButtonLink>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Patient details"
        subtitle={`Search patients / ${patient.patientNo}`}
        actions={
          <Button variant="secondary" onClick={() => (window.history.length > 1 ? router.back() : router.push("/patients"))}>
            <ArrowLeft aria-hidden className="text-primary" strokeWidth={1.75} /> Back to results
          </Button>
        }
      />

      <Card className="grid gap-6 p-6 md:grid-cols-12 md:items-center">
        <div className="flex items-center gap-5 md:col-span-5">
          <Avatar name={patient.fullName} size="lg" />
          <div className="min-w-0">
            <h2 className="truncate text-title text-ink">{patient.fullName}</h2>
            <p className="mt-1 text-body text-primary">{patient.patientNo}</p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:col-span-7">
          <DetailItem label="Date of birth">
            {formatDateOnly(patient.dateOfBirth)} · {ageFrom(patient.dateOfBirth)} years
          </DetailItem>
          <DetailItem label="Gender">{patient.gender}</DetailItem>
          <DetailItem label="Registered">{formatDate(patient.registeredAt)}</DetailItem>
        </dl>
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-5">
          <Card className="p-6">
            <CardHeader
              title="Demographics"
              action={
                canEdit && (
                  <Button variant="secondary" onClick={() => setEditing(true)}>
                    <Pencil aria-hidden className="text-primary" strokeWidth={1.75} /> Edit
                  </Button>
                )
              }
            />
            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
              <DetailItem label="Full name" className="col-span-2">
                {patient.fullName}
              </DetailItem>
              <DetailItem label="Date of birth">{formatDateOnly(patient.dateOfBirth)}</DetailItem>
              <DetailItem label="Gender">{patient.gender}</DetailItem>
              <DetailItem label="Telephone" className="col-span-2">
                {formatPhone(patient.telephone)}
              </DetailItem>
              <DetailItem label="Residential address" className="col-span-2">
                {patient.address}
              </DetailItem>
            </dl>
            <hr className="my-6 border-line" />
            <h3 className="text-card-title text-ink">Next of kin</h3>
            <dl className="mt-5 flex flex-col gap-5">
              <DetailItem label="Name & relationship">
                {patient.nextOfKin.fullName} · {patient.nextOfKin.relationship}
              </DetailItem>
              <DetailItem label="Telephone">{formatPhone(patient.nextOfKin.telephone)}</DetailItem>
            </dl>
          </Card>
          <p className="flex items-center gap-2.5 px-4 text-small text-copy">
            <ShieldCheck aria-hidden className="size-5 text-copy" strokeWidth={1.75} />
            Changes logged · Patient ID locked
          </p>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-7">
          <VisitHistory me={me} patient={patient} />
          {can(me.role, "history:view") && <ChangeHistory patient={patient} />}
        </div>
      </div>

      {canEdit && <EditDemographicsDialog me={me} patient={patient} open={editing} onClose={() => setEditing(false)} />}
    </div>
  );
}
