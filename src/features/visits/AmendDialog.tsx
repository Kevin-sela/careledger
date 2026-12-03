"use client";

import { useState } from "react";
import type { ConsultationNote, StaffAccount } from "@/lib/types";
import { amendNote, ServiceError } from "@/lib/data/service";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { toast } from "@/components/ui/Toast";

export function AmendDialog({ me, note, currentText, onClose }: { me: StaffAccount; note: ConsultationNote; currentText: string; onClose: () => void }) {
  const [text, setText] = useState(currentText);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<{ field?: string; message: string } | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const a = amendNote(me, note.noteId, text, reason);
      toast(`Amendment saved · ${a.noteId}`);
      onClose();
    } catch (err) {
      setError(err instanceof ServiceError ? { field: err.field, message: err.message } : { message: err instanceof Error ? err.message : "Could not save the amendment." });
    }
  }

  return (
    <Dialog open onClose={onClose} title="Add amendment" description={`${note.noteId} · the original entry is kept. Your amendment is saved as a new linked entry.`}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field label="Corrected note" required error={error?.field === "text" ? error.message : undefined}>
          {({ id, describedBy, invalid }) => <Textarea id={id} rows={6} value={text} onChange={(e) => setText(e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} />}
        </Field>
        <Field label="What changed and why" required error={error?.field === "reason" ? error.message : undefined}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Duration corrected: “2 days” → “3 days”. Reason: patient clarified symptom onset." aria-describedby={describedBy} aria-invalid={invalid} />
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
          <Button type="submit">Save amendment</Button>
        </div>
      </form>
    </Dialog>
  );
}
