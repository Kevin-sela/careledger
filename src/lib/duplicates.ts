import type { Patient } from "./types";

export interface MatchSignal {
  field: "name" | "dateOfBirth" | "telephone";
  label: string;
  same: boolean;
}

export interface DuplicateMatch {
  patient: Patient;
  score: number;
  signals: MatchSignal[];
}

export interface Candidate {
  fullName: string;
  dateOfBirth: string;
  telephone: string; // E.164
}

export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(" ");
}

function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]!;
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]!;
      prev[j] = Math.min(prev[j]! + 1, prev[j - 1]! + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length]!;
}

/** Dates that differ only by year, or by a swapped day/month, are a common transcription error. */
function similarDate(a: string, b: string): boolean {
  const [ay, am, ad] = a.split("-");
  const [by, bm, bd] = b.split("-");
  if (am === bm && ad === bd) return true;
  if (ay === by && am === bd && ad === bm) return true;
  return false;
}

/**
 * Scores existing patients against a new registration. A match is a warning, never proof of identity (SRS §6.1).
 * name: exact 3, close spelling 2 · telephone same 2 · date of birth same 2, similar 1. Threshold 3.
 */
export function findPossibleDuplicates(candidate: Candidate, patients: Patient[], limit = 3): DuplicateMatch[] {
  const name = normalizeName(candidate.fullName);
  if (!name) return [];
  const matches: DuplicateMatch[] = [];

  for (const patient of patients) {
    const existing = normalizeName(patient.fullName);
    const nameSame = existing === name;
    const nameClose = !nameSame && levenshtein(existing, name) <= 2;
    const phoneSame = candidate.telephone !== "" && patient.telephone === candidate.telephone;
    const dobSame = patient.dateOfBirth === candidate.dateOfBirth;
    const dobSimilar = !dobSame && candidate.dateOfBirth !== "" && similarDate(patient.dateOfBirth, candidate.dateOfBirth);

    const score = (nameSame ? 3 : nameClose ? 2 : 0) + (phoneSame ? 2 : 0) + (dobSame ? 2 : dobSimilar ? 1 : 0);
    if (score < 3 || (!nameSame && !nameClose && !(phoneSame && dobSame))) continue;

    matches.push({
      patient,
      score,
      signals: [
        { field: "name", label: nameSame ? "same spelling" : nameClose ? "similar spelling" : "different", same: nameSame },
        { field: "dateOfBirth", label: dobSame ? "same date" : "differs", same: dobSame },
        { field: "telephone", label: phoneSame ? "same number" : "different number", same: phoneSame },
      ],
    });
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, limit);
}
