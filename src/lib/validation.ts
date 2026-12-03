import { z } from "zod";

export const PHONE_MESSAGE = "Enter +233 followed by 9 digits.";

/** Accepts "+233 24 123 4567", "0241234567", "+233241234567" → "+233241234567". Returns null if invalid. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[\s()-]/g, "");
  if (/^\+233\d{9}$/.test(digits)) return digits;
  if (/^233\d{9}$/.test(digits)) return `+${digits}`;
  if (/^0\d{9}$/.test(digits)) return `+233${digits.slice(1)}`;
  return null;
}

const phone = z
  .string()
  .trim()
  .min(1, "Telephone is required.")
  .refine((v) => normalizePhone(v) !== null, PHONE_MESSAGE);

/** True only for a real calendar date in yyyy-MM-dd (rejects 31 February, month 13…). */
export function isRealDate(v: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

const pastDate = z
  .string()
  .min(1, "Date of birth is required.")
  .refine((v) => v !== "incomplete", "Enter the day, month and year.")
  .refine((v) => v === "incomplete" || isRealDate(v), "Enter a real date, e.g. 14 August 1992.")
  .refine((v) => !isRealDate(v) || new Date(v) <= new Date(), "Date of birth can't be in the future.")
  .refine((v) => !isRealDate(v) || new Date(v).getUTCFullYear() >= 1900, "Enter a year from 1900 onwards.");

export const RELATIONSHIPS = ["Mother", "Father", "Sister", "Brother", "Husband", "Wife", "Son", "Daughter", "Guardian", "Friend", "Other"] as const;

export const patientSchema = z.object({
  fullName: z.string().trim().min(3, "Enter the patient's full name.").max(120),
  dateOfBirth: pastDate,
  gender: z.enum(["Female", "Male"], { message: "Select a gender." }),
  telephone: phone,
  address: z.string().trim().min(5, "Enter the residential address.").max(200),
  nextOfKin: z.object({
    fullName: z.string().trim().min(3, "Enter the next of kin's full name.").max(120),
    relationship: z.enum(RELATIONSHIPS, { message: "Select a relationship." }),
    telephone: phone,
  }),
});
export type PatientInput = z.infer<typeof patientSchema>;

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Enter your staff username."),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const staffSchema = z.object({
  fullName: z.string().trim().min(3, "Enter the staff member's full name.").max(120),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9._-]{2,31}$/, "Use 3–32 lowercase letters, numbers, dots or dashes."),
  role: z.enum(["receptionist", "doctor", "administrator"]),
  status: z.enum(["enabled", "disabled"]),
  password: z.string().min(10, "Use at least 10 characters."),
  mustChangePassword: z.boolean(),
});
export type StaffInput = z.infer<typeof staffSchema>;

export const noteSchema = z.object({
  diagnosis: z.string().trim().min(1, "Select a diagnosis."),
  text: z.string().trim().min(10, "Write at least a short clinical note."),
});
export type NoteInput = z.infer<typeof noteSchema>;

export const DIAGNOSES = [
  "Tension-type headache (G44.2)",
  "Migraine without aura (G43.0)",
  "Upper respiratory infection (J06.9)",
  "Essential hypertension (I10)",
  "Type 2 diabetes mellitus (E11.9)",
  "Malaria, unspecified (B54)",
  "Gastroenteritis (A09)",
  "Low back pain (M54.5)",
  "Allergic rhinitis (J30.4)",
  "Under investigation",
] as const;
