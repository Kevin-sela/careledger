"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { ConsultationNote, StaffAccount } from "@/lib/types";
import { can } from "@/lib/rbac";
import { useData } from "@/lib/data/store";
import { formatShortDateTime, formatTime, plural } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { AmendDialog } from "./AmendDialog";

export function SavedNotes({ me, visitId }: { me: StaffAccount; visitId: string }) {
  const allNotes = useData((s) => s.notes);
  const staff = useData((s) => s.staff);
  const [amending, setAmending] = useState<ConsultationNote | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const name = (id: string) => staff.find((s) => s.id === id)?.fullName ?? "Unknown";

  const notes = allNotes.filter((n) => n.visitId === visitId);
  const originals = notes.filter((n) => !n.amends).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <Card className="p-6">
      <CardHeader title="Saved notes" subtitle={plural(originals.length, "entry", "entries")} />
      {originals.length === 0 && <p className="mt-5 text-small text-muted">No notes saved for this visit yet.</p>}
      <ol className="mt-2">
        {originals.map((note) => {
          const amendments = notes.filter((n) => n.amends === note.noteId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
          const latest = amendments.at(-1);
          const isOpen = expanded === note.noteId;
          return (
            <li key={note.noteId} className="border-b border-line py-5 last:border-b-0">
              <div className="flex items-start justify-between gap-3">
                <p className="text-small font-medium text-ink">{formatShortDateTime(note.createdAt)}</p>
                {latest ? <Badge tone="outline">Amended</Badge> : <Badge tone="success">Saved</Badge>}
              </div>
              <p className="mt-3 text-body font-medium text-ink">
                {name(note.authorId)} · {note.kind}
              </p>
              <p className="mt-2 text-small whitespace-pre-line text-copy">{(latest ?? note).text}</p>
              {note.diagnosis && <p className="mt-2 text-small font-medium text-ink">Diagnosis: {(latest ?? note).diagnosis}</p>}

              {latest && (
                <div className="mt-3 rounded-control bg-surface-muted px-3 py-3 text-caption">
                  <p className="font-medium text-ink">
                    Amended {formatTime(latest.createdAt)} · {name(latest.authorId)}
                  </p>
                  <p className="mt-1 text-muted">{latest.amendReason}</p>
                  <button type="button" onClick={() => setExpanded(isOpen ? null : note.noteId)} aria-expanded={isOpen} className="mt-1 text-primary hover:underline">
                    {isOpen ? "Hide original entry" : "View original entry & full amendment"}
                  </button>
                  {isOpen && (
                    <div className="mt-3 flex flex-col gap-3 border-t border-line pt-3">
                      <div>
                        <p className="font-medium text-ink">Original · {formatTime(note.createdAt)} · {note.noteId}</p>
                        <p className="mt-1 whitespace-pre-line text-copy">{note.text}</p>
                      </div>
                      {amendments.map((a) => (
                        <div key={a.noteId}>
                          <p className="font-medium text-ink">Amendment · {formatTime(a.createdAt)} · {a.noteId}</p>
                          <p className="mt-1 whitespace-pre-line text-copy">{a.text}</p>
                          <p className="mt-1 text-muted">{a.amendReason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <p className="mt-3 text-caption text-muted">
                {note.visitId} · {note.noteId}
              </p>
              {can(me.role, "clinical:write") && note.authorId === me.id && (
                <button type="button" onClick={() => setAmending(note)} className="mt-2 inline-flex items-center gap-1 text-small text-primary hover:underline">
                  Add amendment <ArrowRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {amending && <AmendDialog me={me} note={amending} currentText={(notes.filter((n) => n.amends === amending.noteId).at(-1) ?? amending).text} onClose={() => setAmending(null)} />}
    </Card>
  );
}
