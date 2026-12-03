"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, UserRoundPen } from "lucide-react";
import type { StaffAccount } from "@/lib/types";
import { DIAGNOSES, noteSchema, type NoteInput } from "@/lib/validation";
import { addNote } from "@/lib/data/service";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { toast } from "@/components/ui/Toast";

export function NoteForm({ me, visitId, onSaved }: { me: StaffAccount; visitId: string; onSaved: () => void }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<NoteInput>({ resolver: zodResolver(noteSchema), defaultValues: { diagnosis: "", text: "" } });

  function onSubmit(values: NoteInput) {
    try {
      const note = addNote(me, visitId, values);
      toast(`Note saved · ${note.noteId}`);
      onSaved();
    } catch (e) {
      setError("root", { message: e instanceof Error ? e.message : "Could not save the note." });
    }
  }

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardHeader title="Note & diagnosis" action={<Badge tone="outline">{isDirty ? "Draft" : "New entry"}</Badge>} />
        <p className="mt-5 flex items-center gap-2.5 rounded-control bg-primary-soft px-3 py-3 text-small text-muted">
          <UserRoundPen aria-hidden className="size-5 text-primary" strokeWidth={1.75} />
          {me.fullName} · {visitId}
        </p>

        <div className="mt-6 flex flex-col gap-5">
          <Field label="Diagnosis" error={errors.diagnosis?.message}>
            {({ id, describedBy, invalid }) => (
              <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("diagnosis")}>
                <option value="">Select a diagnosis</option>
                {DIAGNOSES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Note" error={errors.text?.message} hint="Original entries retained. Amendments tracked.">
            {({ id, describedBy, invalid }) => <Textarea id={id} rows={7} aria-describedby={describedBy} aria-invalid={invalid} placeholder="Findings, assessment and plan…" {...register("text")} />}
          </Field>
          {errors.root && (
            <p role="alert" className="text-small text-danger">
              {errors.root.message}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <Button variant="secondary" disabled={!isDirty} onClick={() => reset()}>
            Discard
          </Button>
          <Button type="submit">
            <Check aria-hidden strokeWidth={2} /> Save
          </Button>
        </div>
      </form>
    </Card>
  );
}
