import { describe, expect, it } from "vitest";
import { findPossibleDuplicates, normalizeName } from "./duplicates";
import { isRealDate, normalizePhone, patientSchema, PHONE_MESSAGE } from "./validation";
import { can } from "./rbac";
import { ageFrom, formatDate, formatDateOnly, formatPhone, initials, greeting } from "./format";
import { buildSeed } from "./data/seed";
import { registrationReport, searchPatients, todayStats, toCsv } from "./selectors";

const NOW = new Date("2026-11-05T10:45:00Z");
const seed = buildSeed(NOW);

describe("phone validation", () => {
  it("normalises Ghana numbers to E.164", () => {
    expect(normalizePhone("+233 24 123 4567")).toBe("+233241234567");
    expect(normalizePhone("0241234567")).toBe("+233241234567");
    expect(normalizePhone("233241234567")).toBe("+233241234567");
  });
  it("rejects incomplete numbers with the designed message", () => {
    expect(normalizePhone("+233 24")).toBeNull();
    const r = patientSchema.safeParse({
      fullName: "Ama Mensah",
      dateOfBirth: "1992-08-14",
      gender: "Female",
      telephone: "+233 24 123 4567",
      address: "8 Garden Road, Madina, Accra",
      nextOfKin: { fullName: "Nana Mensah", relationship: "Sister", telephone: "+233 24" },
    });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe(PHONE_MESSAGE);
  });
  it("accepts only real calendar dates from the Day / Month / Year fields", () => {
    expect(isRealDate("1992-08-14")).toBe(true);
    expect(isRealDate("1992-02-31")).toBe(false);
    expect(patientSchema.shape.dateOfBirth.safeParse("incomplete").error?.issues[0]?.message).toBe("Enter the day, month and year.");
  });
  it("rejects future dates of birth", () => {
    const r = patientSchema.shape.dateOfBirth.safeParse("2999-01-01");
    expect(r.success).toBe(false);
  });
});

describe("duplicate detection (FR04)", () => {
  it("flags same name + same phone even when the date of birth differs", () => {
    const matches = findPossibleDuplicates({ fullName: "Ama Mensah", dateOfBirth: "1992-08-14", telephone: "+233241234567" }, seed.patients);
    expect(matches[0]?.patient.patientNo).toBe("PT-2026-0104");
    const dob = matches[0]!.signals.find((s) => s.field === "dateOfBirth")!;
    expect(dob.same).toBe(false);
  });
  it("matches regardless of name order and case", () => {
    expect(normalizeName("MENSAH ama")).toBe(normalizeName("Ama Mensah"));
  });
  it("tolerates small spelling differences", () => {
    const m = findPossibleDuplicates({ fullName: "Ama Mensa", dateOfBirth: "1990-08-14", telephone: "" }, seed.patients);
    expect(m.some((x) => x.patient.patientNo === "PT-2026-0104")).toBe(true);
  });
  it("does not flag an unrelated person", () => {
    expect(findPossibleDuplicates({ fullName: "Zebulon Quartey", dateOfBirth: "1970-01-01", telephone: "+233209999999" }, seed.patients)).toEqual([]);
  });
});

describe("role permissions (FR09)", () => {
  it("matches the designed matrix", () => {
    expect(can("receptionist", "patients:write")).toBe(true);
    expect(can("receptionist", "clinical:write")).toBe(false);
    expect(can("doctor", "clinical:write")).toBe(true);
    expect(can("doctor", "patients:write")).toBe(false);
    expect(can("administrator", "staff:manage")).toBe(true);
    expect(can("administrator", "clinical:read")).toBe(false);
  });
});

describe("formatting", () => {
  it("uses the designed formats", () => {
    expect(formatDate("2026-11-05T09:20:00Z")).toBe("05 Nov 2026");
    expect(formatDateOnly("1990-08-14")).toBe("14 Aug 1990");
    expect(formatPhone("+233241234567")).toBe("+233 24 123 4567");
    expect(initials("Dr. Daniel Osei")).toBe("DO");
    expect(ageFrom("1990-08-14", NOW)).toBe(36);
    expect(greeting(NOW)).toBe("Good morning");
  });
});

describe("seed data", () => {
  it("has unique patient numbers in PT-YYYY-NNNN format", () => {
    const nos = seed.patients.map((p) => p.patientNo);
    expect(new Set(nos).size).toBe(nos.length);
    expect(nos.every((n) => /^PT-\d{4}-\d{4}$/.test(n))).toBe(true);
    expect(seed.patients).toHaveLength(130);
  });
  it("every visit and note references something that exists (NFR08)", () => {
    const patientNos = new Set(seed.patients.map((p) => p.patientNo));
    const visitIds = new Set(seed.visits.map((v) => v.visitId));
    expect(seed.visits.every((v) => patientNos.has(v.patientNo))).toBe(true);
    expect(seed.notes.every((n) => visitIds.has(n.visitId))).toBe(true);
    expect(visitIds.size).toBe(seed.visits.length);
  });
  it("reproduces the dashboard figures from the design", () => {
    const s = todayStats(seed.patients, seed.visits, NOW);
    expect(s.registeredToday).toHaveLength(5);
    expect(s.visitsToday).toBe(8);
    expect(s.returningToday).toBe(3);
    expect(s.inProgress).toBe(2);
    expect(s.completed).toBe(6);
    expect(s.total).toBe(130);
  });
});

describe("selectors", () => {
  it("searches by patient number and telephone", () => {
    const byNo = searchPatients(seed.patients, seed.visits, { by: "number", q: "pt-2026-0104", gender: "all", sort: "registered-desc" });
    expect(byNo.rows.map((p) => p.fullName)).toEqual(["Ama Mensah"]);
    const byPhone = searchPatients(seed.patients, seed.visits, { by: "telephone", q: "024 123 4567", gender: "all", sort: "registered-desc" });
    expect(byPhone.rows[0]?.patientNo).toBe("PT-2026-0104");
  });
  it("builds the daily report with a staff breakdown", () => {
    const r = registrationReport(seed.patients, seed.staff, "2026-11-05", "all");
    expect(r.rows.map((p) => p.fullName)).toEqual(["Kwesi Boateng", "Abena Owusu", "Yaw Asante", "Efua Adjei", "Kofi Appiah"]);
    expect(r.breakdown.map((b) => [b.staff?.fullName, b.count])).toEqual([
      ["Akosua Addo", 3],
      ["Esi Aidoo", 2],
    ]);
  });
  it("escapes CSV fields", () => {
    expect(toCsv([["a,b", 'say "hi"']])).toBe('"a,b","say ""hi"""');
  });
});

describe("sign-in input tolerance", () => {
  it("ignores case, stray spaces and copied quotes", async () => {
    const { normalizeUsername, normalizePassword } = await import("./data/service");
    expect(normalizeUsername(" Nana. Adu ")).toBe("nana.adu");
    expect(normalizePassword(" `CareLedger2026` ")).toBe("CareLedger2026");
    expect(normalizePassword("CareLedger2026")).toBe("CareLedger2026");
  });
});
