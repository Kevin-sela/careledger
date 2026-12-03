"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useCurrentStaff, resetDemoData } from "@/lib/data/store";
import { ROLE_LABEL, ROLE_PREVIEW } from "@/lib/rbac";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { PageHeader } from "@/components/ui/Misc";
import { toast } from "@/components/ui/Toast";

const FAQ = [
  { q: "I forgot my password", a: "Ask your hospital administrator to set a temporary password from Manage staff. You'll be asked to choose a new one at first sign-in." },
  { q: "A patient already has a record", a: "Always search first. If the duplicate check shows a possible match, verify identity with the patient and use the existing record instead of registering again." },
  { q: "A demographic detail is wrong", a: "Reception can correct demographics from the patient's record. Every correction needs a reason and is kept in the change history." },
  { q: "A clinical note needs correcting", a: "Doctors add an amendment to their own note. The original entry is never overwritten." },
];

export default function HelpPage() {
  const me = useCurrentStaff();
  const [confirm, setConfirm] = useState(false);
  if (!me) return null;
  const preview = ROLE_PREVIEW[me.role];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Help & account support" subtitle="Answers to common questions and what your role can do." />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <CardHeader title="Common questions" />
          <dl className="mt-5 flex flex-col gap-5">
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt className="text-body font-medium text-ink">{f.q}</dt>
                <dd className="mt-1 text-small text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Card className="p-6">
            <CardHeader title="Your access" subtitle={`${me.fullName} · ${ROLE_LABEL[me.role]}`} />
            <ul className="mt-4 list-disc pl-5 text-small text-copy">
              {preview.granted.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            <p className="mt-3 text-small text-muted">{preview.none}</p>
          </Card>
          <Card className="p-6">
            <CardHeader title="Demo data" subtitle="This demo stores fictional records in this browser only." />
            <Button variant="secondary" className="mt-5" onClick={() => setConfirm(true)}>
              <RotateCcw aria-hidden className="text-primary" strokeWidth={1.75} /> Reset demo data
            </Button>
          </Card>
        </div>
      </div>

      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?" description="Patients, visits, notes and staff changes made in this browser are replaced with the original fictional records.">
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              resetDemoData();
              setConfirm(false);
              toast("Demo data reset");
            }}
          >
            Reset demo data
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
