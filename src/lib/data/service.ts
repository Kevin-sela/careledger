"use client";

import { can, PermissionError, type Permission } from "../rbac";
import type { AuditEntry, ConsultationNote, DemographicField, FieldChange, Patient, PatientVisit, StaffAccount } from "../types";
import { normalizePhone, patientSchema, staffSchema, noteSchema, type PatientInput, type StaffInput, type NoteInput } from "../validation";
import { findPossibleDuplicates } from "../duplicates";
import { accraDayKey } from "../format";
import { useData, useSession } from "./store";

/**
 * Demo application tier. Every write checks the actor's permission (SRS §6.2) and writes an audit entry where required.
 * Replace the bodies with API calls when a real backend exists.
 */

export class ServiceError extends Error {
  constructor(
    message: string,
    public field?: string,
  ) {
    super(message);
    this.name = "ServiceError";
  }
}

const pad = (n: number) => String(n).padStart(4, "0");
const nowIso = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 10);

function authorize(actor: StaffAccount | null, permission: Permission): StaffAccount {
  if (!actor || actor.status !== "enabled") throw new PermissionError("Your session has ended. Sign in again.");
  if (!can(actor.role, permission)) throw new PermissionError();
  return actor;
}

export async function hashPassword(password: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ── Auth ─────────────────────────────────────────────────────────────

/** Usernames ignore case and stray spaces (phone keyboards often add "nana. adu" or "Nana.adu "). */
export function normalizeUsername(input: string): string {
  return input.replace(/\s+/g, "").toLowerCase();
}

/** Strips whitespace and quote/backtick characters picked up when a password is copied from a message. */
export function normalizePassword(input: string): string {
  return input.trim().replace(/^[`'"“”‘’]+|[`'"“”‘’]+$/g, "");
}

export async function signIn(username: string, password: string): Promise<StaffAccount> {
  const account = useData.getState().staff.find((s) => s.username === normalizeUsername(username));
  const hash = await hashPassword(normalizePassword(password));
  if (!account || account.passwordHash !== hash) throw new ServiceError("Username or password is incorrect.");
  if (account.status === "disabled") throw new ServiceError("This account is disabled. Contact your hospital administrator.");
  useSession.setState({ staffId: account.id });
  return account;
}

/** First sign-in with a temporary password (FR10 "Require a new password at first sign-in"). */
export async function changePassword(actor: StaffAccount | null, newPassword: string): Promise<void> {
  if (!actor || actor.status !== "enabled") throw new PermissionError("Your session has ended. Sign in again.");
  if (newPassword.length < 10) throw new ServiceError("Use at least 10 characters.", "password");
  const hash = await hashPassword(newPassword);
  if (hash === actor.passwordHash) throw new ServiceError("Choose a password different from the temporary one.", "password");
  const state = useData.getState();
  const entry: AuditEntry = { id: uid(), at: nowIso(), actorId: actor.id, kind: "staff-updated", staffId: actor.id, reason: "Password changed at first sign-in" };
  useData.setState({ staff: state.staff.map((s) => (s.id === actor.id ? { ...s, passwordHash: hash, mustChangePassword: false } : s)), audit: [...state.audit, entry] });
}

export function signOut() {
  useSession.setState({ staffId: null });
}

// ── Patients ─────────────────────────────────────────────────────────

export function checkDuplicates(actor: StaffAccount | null, input: { fullName: string; dateOfBirth: string; telephone: string }) {
  authorize(actor, "patients:write");
  return findPossibleDuplicates(
    { fullName: input.fullName, dateOfBirth: input.dateOfBirth, telephone: normalizePhone(input.telephone) ?? "" },
    useData.getState().patients,
  );
}

export function registerPatient(actor: StaffAccount | null, input: PatientInput, reviewedMatches: string[]): Patient {
  const me = authorize(actor, "patients:write");
  const data = patientSchema.parse(input);
  const matches = checkDuplicates(me, data).map((m) => m.patient.patientNo);
  const unreviewed = matches.filter((m) => !reviewedMatches.includes(m));
  if (unreviewed.length) throw new ServiceError("Review the possible match before registering.");

  const state = useData.getState();
  const next = state.counters.patient + 1;
  const at = nowIso();
  const patient: Patient = {
    patientNo: `PT-${accraDayKey(at).slice(0, 4)}-${pad(next)}`,
    fullName: data.fullName,
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    telephone: normalizePhone(data.telephone)!,
    address: data.address,
    nextOfKin: { ...data.nextOfKin, telephone: normalizePhone(data.nextOfKin.telephone)! },
    registeredAt: at,
    registeredBy: me.id,
  };
  if (state.patients.some((p) => p.patientNo === patient.patientNo)) throw new ServiceError("Patient number collision. Try again.");
  const entry: AuditEntry = { id: uid(), at, actorId: me.id, kind: "patient-created", patientNo: patient.patientNo };
  useData.setState({ patients: [...state.patients, patient], audit: [...state.audit, entry], counters: { ...state.counters, patient: next } });
  return patient;
}

function display(field: DemographicField, p: Patient): string {
  if (field === "nextOfKin") return `${p.nextOfKin.fullName} · ${p.nextOfKin.relationship} · ${p.nextOfKin.telephone}`;
  return p[field];
}

export function updateDemographics(actor: StaffAccount | null, patientNo: string, input: PatientInput, reason: string): FieldChange[] {
  const me = authorize(actor, "patients:write");
  if (reason.trim().length < 5) throw new ServiceError("Give a reason for the correction.", "reason");
  const data = patientSchema.parse(input);
  const state = useData.getState();
  const current = state.patients.find((p) => p.patientNo === patientNo);
  if (!current) throw new ServiceError("Patient not found.");

  const updated: Patient = {
    ...current,
    fullName: data.fullName,
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    telephone: normalizePhone(data.telephone)!,
    address: data.address,
    nextOfKin: { ...data.nextOfKin, telephone: normalizePhone(data.nextOfKin.telephone)! },
  };
  const fields: DemographicField[] = ["fullName", "dateOfBirth", "gender", "telephone", "address", "nextOfKin"];
  const changes = fields.filter((f) => display(f, current) !== display(f, updated)).map((f) => ({ field: f, from: display(f, current), to: display(f, updated) }));
  if (!changes.length) throw new ServiceError("No changes to save.");

  const entry: AuditEntry = { id: uid(), at: nowIso(), actorId: me.id, kind: "patient-updated", patientNo, changes, reason: reason.trim() };
  useData.setState({ patients: state.patients.map((p) => (p.patientNo === patientNo ? updated : p)), audit: [...state.audit, entry] });
  return changes;
}

// ── Visits & notes ───────────────────────────────────────────────────

export function recordVisit(actor: StaffAccount | null, patientNo: string, concern: string, doctorId: string): PatientVisit {
  const me = authorize(actor, "visits:record");
  const state = useData.getState();
  if (!state.patients.some((p) => p.patientNo === patientNo)) throw new ServiceError("Patient not found.");
  const doctor = state.staff.find((s) => s.id === doctorId && s.role === "doctor" && s.status === "enabled");
  if (!doctor) throw new ServiceError("Choose a doctor.", "doctorId");
  if (concern.trim().length < 3) throw new ServiceError("Describe the reason for the visit.", "concern");
  if (state.visits.some((v) => v.patientNo === patientNo && v.status === "in-progress")) throw new ServiceError("This patient already has a visit in progress.");

  const next = state.counters.visit + 1;
  const visit: PatientVisit = {
    visitId: `V-${accraDayKey(new Date()).slice(0, 4)}-${pad(next)}`,
    patientNo,
    type: state.visits.some((v) => v.patientNo === patientNo) ? "Returning visit" : "First visit",
    concern: concern.trim(),
    startedAt: nowIso(),
    doctorId,
    status: "in-progress",
    recordedBy: me.id,
  };
  useData.setState({ visits: [...state.visits, visit], counters: { ...state.counters, visit: next } });
  return visit;
}

function editableVisit(me: StaffAccount, visitId: string): PatientVisit {
  const visit = useData.getState().visits.find((v) => v.visitId === visitId);
  if (!visit) throw new ServiceError("Visit not found.");
  if (visit.status !== "in-progress") throw new ServiceError("This visit is completed. Add an amendment instead.");
  if (visit.doctorId !== me.id) throw new PermissionError("Only the assigned doctor can write notes for this visit.");
  return visit;
}

export function addNote(actor: StaffAccount | null, visitId: string, input: NoteInput): ConsultationNote {
  const me = authorize(actor, "clinical:write");
  const visit = editableVisit(me, visitId);
  const data = noteSchema.parse(input);
  const state = useData.getState();
  const count = state.notes.filter((n) => n.visitId === visitId && !n.amends).length;
  const note: ConsultationNote = {
    noteId: `N-${visit.visitId.slice(-4)}-${String(count + 1).padStart(2, "0")}`,
    visitId,
    authorId: me.id,
    createdAt: nowIso(),
    kind: count === 0 ? "Initial assessment" : "Progress note",
    diagnosis: data.diagnosis,
    text: data.text,
  };
  useData.setState({ notes: [...state.notes, note] });
  return note;
}

export function amendNote(actor: StaffAccount | null, noteId: string, text: string, reason: string): ConsultationNote {
  const me = authorize(actor, "clinical:write");
  const state = useData.getState();
  const original = state.notes.find((n) => n.noteId === noteId);
  if (!original || original.amends) throw new ServiceError("Note not found.");
  if (original.authorId !== me.id) throw new PermissionError("Only the author can amend this note.");
  if (text.trim().length < 10) throw new ServiceError("Write the corrected note.", "text");
  if (reason.trim().length < 5) throw new ServiceError("Give a reason for the amendment.", "reason");
  const n = state.notes.filter((x) => x.amends === noteId).length + 1;
  const amendment: ConsultationNote = {
    noteId: `${noteId}-A${n}`,
    visitId: original.visitId,
    authorId: me.id,
    createdAt: nowIso(),
    kind: "Amendment",
    amends: noteId,
    diagnosis: original.diagnosis,
    text: text.trim(),
    amendReason: reason.trim(),
  };
  useData.setState({ notes: [...state.notes, amendment] });
  return amendment;
}

export function completeVisit(actor: StaffAccount | null, visitId: string) {
  const me = authorize(actor, "clinical:write");
  editableVisit(me, visitId);
  const state = useData.getState();
  if (!state.notes.some((n) => n.visitId === visitId)) throw new ServiceError("Save at least one note before completing the visit.");
  useData.setState({ visits: state.visits.map((v) => (v.visitId === visitId ? { ...v, status: "completed", completedAt: nowIso() } : v)) });
}

// ── Staff ────────────────────────────────────────────────────────────

export async function createStaff(actor: StaffAccount | null, input: StaffInput): Promise<StaffAccount> {
  const me = authorize(actor, "staff:manage");
  const data = staffSchema.parse(input);
  const state = useData.getState();
  if (state.staff.some((s) => s.username === data.username)) throw new ServiceError("This username is already taken.", "username");
  const account: StaffAccount = {
    id: `s-${uid()}`,
    fullName: data.fullName,
    username: data.username,
    role: data.role,
    status: data.status,
    passwordHash: await hashPassword(data.password),
    mustChangePassword: data.mustChangePassword,
    createdAt: nowIso(),
  };
  const entry: AuditEntry = { id: uid(), at: account.createdAt, actorId: me.id, kind: "staff-created", staffId: account.id };
  useData.setState({ staff: [...useData.getState().staff, account], audit: [...useData.getState().audit, entry] });
  return account;
}

export function updateStaff(actor: StaffAccount | null, staffId: string, patch: Pick<StaffAccount, "role" | "status">) {
  const me = authorize(actor, "staff:manage");
  if (staffId === me.id && (patch.status === "disabled" || patch.role !== me.role)) throw new ServiceError("You can't disable or change the role of your own account.");
  const state = useData.getState();
  const current = state.staff.find((s) => s.id === staffId);
  if (!current) throw new ServiceError("Account not found.");
  const entry: AuditEntry = { id: uid(), at: nowIso(), actorId: me.id, kind: "staff-updated", staffId, reason: `Role ${current.role} → ${patch.role}; status ${current.status} → ${patch.status}` };
  useData.setState({ staff: state.staff.map((s) => (s.id === staffId ? { ...s, ...patch } : s)), audit: [...state.audit, entry] });
}
