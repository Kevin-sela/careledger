import { addMinutes, differenceInCalendarDays, addDays, parseISO, format } from "date-fns";
import type { AuditEntry, ConsultationNote, Gender, Patient, PatientVisit, StaffAccount } from "../types";
import { accraDayKey } from "../format";
import { RELATIONSHIPS, DIAGNOSES } from "../validation";

/** SHA-256("CareLedger2026") — demo stand-in for a server-side bcrypt/Argon2 hash (NFR02). */
export const DEMO_PASSWORD = "CareLedger2026";
const DEMO_HASH = "9f9d75ae5da8a2a260ec1e48159a57a19c792d09354d17ab4a75fc06d88f5248";

export interface DemoData {
  staff: StaffAccount[];
  patients: Patient[];
  visits: PatientVisit[];
  notes: ConsultationNote[];
  audit: AuditEntry[];
  counters: { patient: number; visit: number };
}

const STAFF: StaffAccount[] = [
  { id: "s-akosua", fullName: "Akosua Addo", username: "akosua.addo", role: "receptionist", status: "enabled", passwordHash: DEMO_HASH, mustChangePassword: false, createdAt: "2026-01-02T08:00:00Z" },
  { id: "s-esi", fullName: "Esi Aidoo", username: "esi.aidoo", role: "receptionist", status: "enabled", passwordHash: DEMO_HASH, mustChangePassword: false, createdAt: "2026-01-02T08:05:00Z" },
  { id: "s-daniel", fullName: "Dr. Daniel Osei", username: "daniel.osei", role: "doctor", status: "enabled", passwordHash: DEMO_HASH, mustChangePassword: false, createdAt: "2026-01-02T08:10:00Z" },
  { id: "s-akua", fullName: "Dr. Akua Agyeman", username: "akua.agyeman", role: "doctor", status: "enabled", passwordHash: DEMO_HASH, mustChangePassword: false, createdAt: "2026-01-02T08:15:00Z" },
  { id: "s-nana", fullName: "Nana Adu", username: "nana.adu", role: "administrator", status: "enabled", passwordHash: DEMO_HASH, mustChangePassword: false, createdAt: "2026-01-02T07:50:00Z" },
  { id: "s-kwame", fullName: "Kwame Antwi", username: "kwame.antwi", role: "receptionist", status: "disabled", passwordHash: DEMO_HASH, mustChangePassword: false, createdAt: "2026-02-10T09:00:00Z" },
];

const FEMALE = ["Ama", "Akosua", "Abena", "Efua", "Esi", "Adwoa", "Afua", "Yaa", "Akua", "Araba", "Adjoa", "Mansa", "Nana", "Dzifa", "Selasi", "Mabel", "Gifty", "Comfort", "Linda", "Joyce"];
const MALE = ["Kofi", "Kwame", "Kwesi", "Yaw", "Kojo", "Kwabena", "Kwaku", "Fiifi", "Ekow", "Nii", "Kpakpo", "Selorm", "Elikem", "Samuel", "Emmanuel", "Isaac", "Daniel", "Prince", "Richard", "Joseph"];
const SURNAMES = ["Mensah", "Owusu", "Boateng", "Asante", "Appiah", "Adjei", "Osei", "Agyeman", "Danso", "Ansah", "Amoah", "Ofori", "Quaye", "Tetteh", "Lartey", "Amponsah", "Badu", "Frimpong", "Sarpong", "Darko", "Nkansah", "Acheampong", "Kumi", "Addai", "Annan"];
const PLACES = ["Madina, Accra", "Osu, Accra", "Adenta, Accra", "Dansoman, Accra", "Achimota, Accra", "Tema Community 7", "Kasoa, Central", "East Legon, Accra", "Labadi, Accra", "Teshie, Accra", "Spintex, Accra", "Kaneshie, Accra", "Dome, Accra", "Ashaiman, Tema"];
const STREETS = ["Garden Road", "Palm Close", "Market Road", "Station Lane", "Church Street", "Mango Avenue", "School Road", "Lagoon Drive", "Cedar Close", "Unity Street"];
const CONCERNS = ["General consultation", "Fever and body aches", "Persistent cough", "Blood pressure review", "Stomach pain", "Back pain", "Follow-up review", "Skin rash", "Diabetes review", "Headache"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const pad = (n: number) => String(n).padStart(4, "0");
const pnum = (year: string | number, n: number) => `PT-${year}-${pad(n)}`;
const vnum = (n: number) => `V-2026-${pad(n)}`;
const at = (day: string, time: string) => `${day}T${time}:00Z`; // Accra is GMT+0 all year

export function buildSeed(now: Date = new Date()): DemoData {
  const rand = rng(20261105);
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)]!;
  const today = accraDayKey(now);
  const year = today.slice(0, 4);
  const lastHistoric = differenceInCalendarDays(parseISO(today), parseISO("2026-11-28")) > 0 ? "2026-11-28" : format(addDays(parseISO(today), -1), "yyyy-MM-dd");

  const patients: Patient[] = [];
  const visits: PatientVisit[] = [];
  const notes: ConsultationNote[] = [];
  const audit: AuditEntry[] = [];
  const receptionists = ["s-akosua", "s-esi"];
  const doctors = ["s-daniel", "s-akua"];

  function regDayFor(i: number): string {
    // 1..104 → 5 Jan to 12 Aug, 105..125 → 13 Aug to lastHistoric
    const [start, end, from, to] = i <= 104 ? ["2026-01-05", "2026-08-12", 1, 104] : ["2026-08-13", lastHistoric, 105, 125];
    const span = Math.max(0, differenceInCalendarDays(parseISO(end), parseISO(start)));
    const offset = to === from ? 0 : Math.round(((i - from) / (to - from)) * span);
    return format(addDays(parseISO(start), offset), "yyyy-MM-dd");
  }

  function makePerson(gender: Gender) {
    const first = pick(gender === "Female" ? FEMALE : MALE);
    const last = pick(SURNAMES);
    const y = 1950 + Math.floor(rand() * 56);
    const m = 1 + Math.floor(rand() * 12);
    const d = 1 + Math.floor(rand() * 28);
    return {
      fullName: `${first} ${last}`,
      dateOfBirth: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      address: `${1 + Math.floor(rand() * 60)} ${pick(STREETS)}, ${pick(PLACES)}`,
      kin: { fullName: `${pick(rand() > 0.5 ? FEMALE : MALE)} ${last}`, relationship: pick(RELATIONSHIPS.slice(0, 10)) },
    };
  }

  // Historic patients 0001–0125
  for (let i = 1; i <= 125; i++) {
    const day = regDayFor(i);
    const time = `${String(8 + (i % 8)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`;
    const registeredBy = receptionists[i % 2]!;
    if (i === 104) {
      patients.push({
        patientNo: pnum(2026, 104), fullName: "Ama Mensah", dateOfBirth: "1990-08-14", gender: "Female", telephone: "+233241234507",
        address: "8 Market Road, Osu", nextOfKin: { fullName: "Kojo Mensah", relationship: "Husband", telephone: "+233205550104" },
        registeredAt: at("2026-08-12", "10:42"), registeredBy: "s-akosua",
      });
    } else {
      const gender: Gender = rand() > 0.5 ? "Female" : "Male";
      const p = makePerson(gender);
      patients.push({
        patientNo: pnum(day.slice(0, 4), i), fullName: p.fullName, dateOfBirth: p.dateOfBirth, gender,
        telephone: `+2332${pick(["4", "0", "7", "5"])}555${pad(i)}`, address: p.address,
        nextOfKin: { fullName: p.kin.fullName, relationship: p.kin.relationship, telephone: `+23320${String(5550000 + i * 13).padStart(7, "0")}` },
        registeredAt: at(day, time), registeredBy,
      });
    }
    const patient = patients[patients.length - 1]!;
    audit.push({ id: `a-p-${i}`, at: patient.registeredAt, actorId: patient.registeredBy, kind: "patient-created", patientNo: patient.patientNo });

    // First visit for each historic patient: V-2026-NNNN matches the patient sequence.
    const vStart = addMinutes(parseISO(patient.registeredAt), 23).toISOString();
    const doctorId = i === 104 ? "s-akua" : doctors[i % 2]!;
    const diagnosis = i === 104 ? "Upper respiratory infection (J06.9)" : pick(DIAGNOSES.slice(0, 9));
    visits.push({
      visitId: vnum(i), patientNo: patient.patientNo, type: "First visit", concern: i === 104 ? "General consultation" : pick(CONCERNS),
      startedAt: vStart, completedAt: addMinutes(parseISO(vStart), 35).toISOString(), doctorId, status: "completed", recordedBy: patient.registeredBy,
    });
    notes.push({
      noteId: `N-${pad(i)}-01`, visitId: vnum(i), authorId: doctorId, createdAt: addMinutes(parseISO(vStart), 20).toISOString(),
      kind: "Initial assessment", diagnosis,
      text: i === 104 ? "Sore throat, mild fever and nasal congestion for 2 days. Chest clear. Advised fluids, rest and paracetamol." : "History taken and examination completed. Findings discussed with the patient. Advised to return if symptoms worsen.",
    });
  }

  // Returning visits 0126–0200 (0172 is Ama Mensah's headache assessment)
  for (let v = 126; v <= 200; v++) {
    if (v === 172) {
      visits.push({ visitId: vnum(172), patientNo: pnum(2026, 104), type: "Returning visit", concern: "Headache assessment", startedAt: at("2026-10-21", "10:10"), completedAt: at("2026-10-21", "10:48"), doctorId: "s-daniel", status: "completed", recordedBy: "s-esi" });
      notes.push({ noteId: "N-0172-01", visitId: vnum(172), authorId: "s-daniel", createdAt: at("2026-10-21", "10:30"), kind: "Initial assessment", diagnosis: "Tension-type headache (G44.2)", text: "Intermittent frontal headache for 1 week, worse in the evenings. No visual change, no vomiting. Normal neurological examination. Advised hydration, regular sleep and simple analgesia." });
      continue;
    }
    const patient = patients[Math.floor(rand() * 100)]!;
    const base = parseISO(patient.registeredAt);
    const maxDays = Math.max(1, differenceInCalendarDays(parseISO(lastHistoric), base));
    const day = format(addDays(base, 1 + Math.floor(rand() * maxDays)), "yyyy-MM-dd");
    const start = at(day, `${String(8 + Math.floor(rand() * 8)).padStart(2, "0")}:${String(Math.floor(rand() * 60)).padStart(2, "0")}`);
    const doctorId = pick(doctors);
    visits.push({ visitId: vnum(v), patientNo: patient.patientNo, type: "Returning visit", concern: pick(CONCERNS), startedAt: start, completedAt: addMinutes(parseISO(start), 30).toISOString(), doctorId, status: "completed", recordedBy: pick(receptionists) });
    notes.push({ noteId: `N-${pad(v)}-01`, visitId: vnum(v), authorId: doctorId, createdAt: addMinutes(parseISO(start), 15).toISOString(), kind: "Progress note", diagnosis: pick(DIAGNOSES.slice(0, 9)), text: "Reviewed since last visit. Symptoms improving. Continue current plan and return for review if needed." });
  }

  // Ama Mensah's demographic corrections
  const ama = patients[103]!;
  audit.push({ id: "a-ama-1", at: at("2026-10-21", "09:54"), actorId: "s-esi", kind: "patient-updated", patientNo: ama.patientNo, changes: [{ field: "address", from: "8 Market Road, Osu", to: "14 Palm Close, Osu, Accra" }], reason: "patient reported a change of residence." });
  audit.push({ id: "a-ama-2", at: at("2026-10-30", "14:06"), actorId: "s-akosua", kind: "patient-updated", patientNo: ama.patientNo, changes: [{ field: "telephone", from: "+233241234507", to: "+233241234567" }], reason: "patient confirmed a transcription correction." });
  ama.address = "14 Palm Close, Osu, Accra";
  ama.telephone = "+233241234567";

  // Today's five new registrations (PT-YYYY-0126…0130)
  const todays: Array<[string, string, Gender, string, string]> = [
    ["Kwesi Boateng", "1982-06-06", "Male", "08:12", "s-akosua"],
    ["Abena Owusu", "2001-01-30", "Female", "08:36", "s-esi"],
    ["Yaw Asante", "1974-03-22", "Male", "09:04", "s-akosua"],
    ["Efua Adjei", "1995-12-09", "Female", "09:48", "s-esi"],
    ["Kofi Appiah", "1988-07-17", "Male", "10:16", "s-akosua"],
  ];
  todays.forEach(([fullName, dob, gender, time, by], k) => {
    const n = 126 + k;
    const p = makePerson(gender);
    patients.push({
      patientNo: pnum(year, n), fullName, dateOfBirth: dob, gender, telephone: `+23324555${pad(n)}`, address: p.address,
      nextOfKin: { fullName: p.kin.fullName, relationship: p.kin.relationship, telephone: `+23320555${pad(n + 400)}` },
      registeredAt: at(today, time), registeredBy: by,
    });
    audit.push({ id: `a-p-${n}`, at: at(today, time), actorId: by, kind: "patient-created", patientNo: pnum(year, n) });
  });

  // Today's eight visits: 5 first visits + 3 returning; 2 in progress, 6 completed.
  const todayVisits: Array<[number, string, PatientVisit["type"], string, string, string, boolean]> = [
    [201, pnum(year, 126), "First visit", "08:30", "Lower back pain", "s-akua", true],
    [202, patients[11]!.patientNo, "Returning visit", "08:44", "Blood pressure review", "s-daniel", true],
    [203, pnum(year, 127), "First visit", "08:55", "Fever and body aches", "s-akua", true],
    [204, pnum(year, 128), "First visit", "09:12", "Diabetes review", "s-daniel", true],
    [205, patients[57]!.patientNo, "Returning visit", "09:16", "Follow-up review", "s-akua", true],
    [206, pnum(year, 129), "First visit", "10:05", "Skin rash", "s-akua", true],
    [207, pnum(year, 130), "First visit", "10:28", "Persistent cough", "s-akua", false],
    [208, ama.patientNo, "Returning visit", "09:20", "Headache for 3 days", "s-daniel", false],
  ];
  for (const [n, patientNo, type, time, concern, doctorId, done] of todayVisits) {
    const start = at(today, time);
    visits.push({ visitId: vnum(n), patientNo, type, concern, startedAt: start, completedAt: done ? addMinutes(parseISO(start), 25).toISOString() : undefined, doctorId, status: done ? "completed" : "in-progress", recordedBy: n % 2 ? "s-akosua" : "s-esi" });
    if (done) notes.push({ noteId: `N-${pad(n)}-01`, visitId: vnum(n), authorId: doctorId, createdAt: addMinutes(parseISO(start), 15).toISOString(), kind: "Initial assessment", diagnosis: pick(DIAGNOSES.slice(0, 9)), text: "Assessment completed. Plan discussed with the patient." });
  }
  notes.push(
    { noteId: "N-0208-01", visitId: vnum(208), authorId: "s-daniel", createdAt: at(today, "09:35"), kind: "Initial assessment", diagnosis: "Tension-type headache (G44.2)", text: "Bilateral, pressure-like headache for 2 days. No focal neurological deficit on examination." },
    { noteId: "N-0208-01-A1", visitId: vnum(208), authorId: "s-daniel", createdAt: at(today, "09:42"), kind: "Amendment", amends: "N-0208-01", diagnosis: "Tension-type headache (G44.2)", text: "Bilateral, pressure-like headache for 3 days. No focal neurological deficit on examination.", amendReason: "Duration corrected: “2 days” → “3 days”. Reason: patient clarified symptom onset." },
    { noteId: "N-0208-02", visitId: vnum(208), authorId: "s-daniel", createdAt: at(today, "10:05"), kind: "Progress note", text: "Patient resting comfortably. Headache improving. Review before completing visit." },
  );

  for (const s of STAFF) audit.push({ id: `a-s-${s.id}`, at: s.createdAt, actorId: "s-nana", kind: "staff-created", staffId: s.id });

  return { staff: STAFF.map((s) => ({ ...s })), patients, visits, notes, audit, counters: { patient: 130, visit: 208 } };
}
