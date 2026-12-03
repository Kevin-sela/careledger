import type { Gender, Patient, PatientVisit, StaffAccount } from "./types";
import { accraDayKey } from "./format";
import { normalizePhone } from "./validation";

export function lastVisitMap(visits: PatientVisit[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const v of visits) {
    const prev = map.get(v.patientNo);
    if (!prev || v.startedAt > prev) map.set(v.patientNo, v.startedAt);
  }
  return map;
}

export function todayStats(patients: Patient[], visits: PatientVisit[], now: Date = new Date()) {
  const today = accraDayKey(now);
  const registeredToday = patients.filter((p) => accraDayKey(p.registeredAt) === today).sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  const visitsToday = visits.filter((v) => accraDayKey(v.startedAt) === today);
  return {
    registeredToday,
    visitsToday: visitsToday.length,
    returningToday: visitsToday.filter((v) => v.type === "Returning visit").length,
    inProgress: visitsToday.filter((v) => v.status === "in-progress").length,
    completed: visitsToday.filter((v) => v.status === "completed").length,
    total: patients.length,
  };
}

export type SearchBy = "name" | "number" | "telephone";
export type SortKey = "registered-desc" | "registered-asc" | "name-asc" | "visit-desc";

export const SORT_LABEL: Record<SortKey, string> = {
  "registered-desc": "registration date, newest",
  "registered-asc": "registration date, oldest",
  "name-asc": "name, A–Z",
  "visit-desc": "last visit, newest",
};

export interface SearchParams {
  by: SearchBy;
  q: string;
  gender: Gender | "all";
  sort: SortKey;
}

export function searchPatients(patients: Patient[], visits: PatientVisit[], params: SearchParams) {
  const q = params.q.trim().toLowerCase();
  const last = lastVisitMap(visits);
  let rows = patients.filter((p) => {
    if (params.gender !== "all" && p.gender !== params.gender) return false;
    if (!q) return true;
    if (params.by === "name") return p.fullName.toLowerCase().includes(q);
    if (params.by === "number") return p.patientNo.toLowerCase().includes(q.replace(/\s/g, ""));
    const digits = q.replace(/\D/g, "");
    const normalized = normalizePhone(q);
    if (normalized) return p.telephone === normalized;
    const local = p.telephone.replace("+233", "0");
    return digits.length >= 3 && (p.telephone.includes(digits) || local.includes(digits));
  });
  rows = [...rows].sort((a, b) => {
    switch (params.sort) {
      case "registered-asc":
        return a.registeredAt.localeCompare(b.registeredAt);
      case "name-asc":
        return a.fullName.localeCompare(b.fullName);
      case "visit-desc":
        return (last.get(b.patientNo) ?? "").localeCompare(last.get(a.patientNo) ?? "");
      default:
        return b.registeredAt.localeCompare(a.registeredAt);
    }
  });
  return { rows, last };
}

export function registrationReport(patients: Patient[], staff: StaffAccount[], day: string, registeredBy: string | "all") {
  const rows = patients
    .filter((p) => accraDayKey(p.registeredAt) === day && (registeredBy === "all" || p.registeredBy === registeredBy))
    .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt));
  const counts = new Map<string, number>();
  for (const p of rows) counts.set(p.registeredBy, (counts.get(p.registeredBy) ?? 0) + 1);
  const breakdown = [...counts.entries()]
    .map(([id, count]) => ({ staff: staff.find((s) => s.id === id), count }))
    .sort((a, b) => b.count - a.count);
  return { rows, breakdown, first: rows[0], latest: rows[rows.length - 1] };
}

export function toCsv(rows: string[][]): string {
  return rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(",")).join("\r\n");
}
