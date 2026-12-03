export type Role = "receptionist" | "doctor" | "administrator";
export type Gender = "Female" | "Male";
export type AccountStatus = "enabled" | "disabled";

export interface StaffAccount {
  id: string;
  fullName: string;
  username: string;
  role: Role;
  status: AccountStatus;
  passwordHash: string;
  mustChangePassword: boolean;
  createdAt: string;
}

export interface NextOfKin {
  fullName: string;
  relationship: string;
  telephone: string;
}

export interface Patient {
  patientNo: string;
  fullName: string;
  dateOfBirth: string; // yyyy-MM-dd
  gender: Gender;
  telephone: string; // E.164
  address: string;
  nextOfKin: NextOfKin;
  registeredAt: string; // ISO
  registeredBy: string; // staff id
}

export type VisitType = "First visit" | "Returning visit";
export type VisitStatus = "in-progress" | "completed";

export interface PatientVisit {
  visitId: string;
  patientNo: string;
  type: VisitType;
  concern: string;
  startedAt: string;
  completedAt?: string;
  doctorId: string;
  status: VisitStatus;
  recordedBy: string;
}

export interface ConsultationNote {
  noteId: string;
  visitId: string;
  authorId: string;
  createdAt: string;
  kind: "Initial assessment" | "Progress note" | "Amendment";
  diagnosis?: string;
  text: string;
  amends?: string;
  amendReason?: string;
}

export type DemographicField = "fullName" | "dateOfBirth" | "gender" | "telephone" | "address" | "nextOfKin";

export interface FieldChange {
  field: DemographicField;
  from: string;
  to: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  actorId: string;
  kind: "patient-created" | "patient-updated" | "staff-created" | "staff-updated";
  patientNo?: string;
  staffId?: string;
  changes?: FieldChange[];
  reason?: string;
}
