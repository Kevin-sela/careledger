# AGENTS.md — instructions for AI coding agents (Claude)

You are building **CareLedger**: the patient registration and records module of a Hospital Management System (AIT · Group 5 · Software Engineering CAC). Three staff roles use it — **Receptionist**, **Doctor**, **Administrator**. Patients never sign in.

Read these before writing any code, every session:

1. **AGENTS.md** (this file) — how to work
2. **DESIGN.md** — tokens, components, copy, screen → route map
3. **LIBRARY.md** — the only libraries you may use
4. The PNG in `/designs` for the screen you are building — **open and look at it** before coding
5. The SRS (`Hospital_Management_System_SRS_Group_5.docx`) is the source for requirement IDs (FR01–FR12, NFR01–NFR08)

If these conflict: designs > DESIGN.md > this file > your own preferences.

---

## 1. Product in one paragraph

A receptionist signs in, **searches for the patient first**, and only registers a new patient if none exists. Registration checks for **possible duplicates** (same name, same phone, similar date of birth) and requires a human review before a new record is created; once confirmed the patient gets a unique, never-reused number `PT-YYYY-NNNN`. Receptionists correct demographics with a reason, and every change is logged (actor, time, old → new). A doctor opens a visit (`V-YYYY-NNNN`) and records consultation notes and diagnoses; **notes are never overwritten — amendments are new linked entries**. Administrators manage staff accounts and roles and view the daily registration report. All data is **fictional** and the UI says so ("Demo · fictional patient data").

---

## 2. Data layer (demo backend)

There is no hosted database yet. The app ships a **demo service layer** that behaves like the SRS application tier:

| Item | Value |
|---|---|
| Location | `src/lib/data/` (`store.ts` state, `service.ts` operations, `seed.ts` fictional data) |
| Persistence | Browser `localStorage` key `careledger-demo-v1` (per device). "Reset demo data" in Help restores the seed |
| Session | `sessionStorage` (signed-in staff id) — ends when the tab closes (shared workstation rule) |
| Passwords | Stored only as SHA-256 hashes in the seed (NFR02 stand-in for bcrypt/Argon2 on a real server) |
| Dates | ISO 8601 strings; display in `Africa/Accra` (GMT) |
| Demo accounts | `akosua.addo`, `esi.aidoo` (Receptionist) · `daniel.osei`, `akua.agyeman` (Doctor) · `nana.adu` (Administrator). Password for all: `CareLedger2026` |

### Rules
- Components never touch the store directly for writes — they call functions in `service.ts`. Every service function **checks the actor's permission** (`can(role, permission)` in `src/lib/rbac.ts`) and throws `PermissionError` if denied. Hiding a button is never the only protection (SRS §6.2).
- Every demographic change and staff-access change writes an `AuditEntry`.
- `ConsultationNote` entries are append-only. An amendment is a new note with `amends: <noteId>`.
- Patient numbers come from a counter that only increases — never reuse or recompute from array length.
- Staff accounts are **disabled, never deleted**.
- When a real API exists, replace the bodies of `service.ts` functions; the components should not need to change.

---

## 3. Commands

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm lint
pnpm typecheck
pnpm test         # vitest — domain logic
pnpm build
```

Before saying a task is done, run **`pnpm lint && pnpm typecheck && pnpm test && pnpm build`** and fix everything.

---

## 4. Where code goes

```
src/
  app/
    login/                    # Staff login
    (workspace)/              # signed-in layout: Sidebar + TopBar + footer
      dashboard/              # Receptionist dashboard
      patients/               # Search patients
      patients/register/      # Register patient · duplicate review
      patients/[patientNo]/   # Patient details & demographic history
      consult/                # Doctor: open visits queue
      visits/[visitId]/       # Doctor consultation (read-only for receptionist)
      admin/staff/            # Administrator: manage staff
      admin/report/           # Administrator: daily registration report
      help/
  components/ui/              # Button, Input, Select, Card, Badge, Table, Stepper… (DESIGN.md §5)
  components/layout/          # Sidebar, TopBar, PageHeader, Logo
  features/<domain>/          # patients, visits, staff, report, auth
  lib/
    data/                     # demo backend (see §2)
    format.ts                 # formatDate, formatDateTime, formatTime, ageFrom, initials
    validation.ts             # zod schemas + Ghana phone rules
    duplicates.ts             # duplicate-match scoring
    rbac.ts                   # roles → permissions matrix
```

Rules:
- No business logic in `app/` route files — they compose `features/`.
- One component per file, PascalCase filename, named export.
- Keep components under ~200 lines; split when bigger.

---

## 5. How to build a screen

1. Open the PNG in `/designs`. List the components it uses (DESIGN.md §5).
2. Build missing primitives in `components/ui` first, tokens only.
3. Add/extend the service function and its permission check.
4. Build the page at 1440 first (designs are desktop), then make it usable at 390 (sidebar becomes a top menu, grids stack).
5. **Use the exact copy from the PNG.**
6. States: empty, validation error, permission denied, success toast.
7. Accessibility: labels, focus ring, keyboard, status in words not colour only.
8. Unit-test any logic (duplicates, validation, numbering, RBAC).
9. Compare with the PNG side by side.

---

## 6. Coding conventions

- TypeScript strict, no `any`, no `@ts-ignore`.
- Tailwind v4 tokens only (`src/app/globals.css` `@theme`). No raw hex or arbitrary values in classNames.
- `cn()` for conditional classes, `cva` for variants.
- Forms: React Hook Form + zod (`lib/validation.ts`).
- Formatting only through `lib/format.ts`. Never inline `toLocaleString`.
- Search tab, query, gender, sort, page, report date/filter live in the URL.
- Name things the way the SRS does: `Patient`, `PatientVisit`, `ConsultationNote`, `StaffAccount`, `Role`, `AuditEntry`.

---

## 7. Product rules the UI must respect (from the SRS)

- **FR01** Individual credentials. Disabled accounts cannot sign in. Show "Authorized staff only…" and the shared-workstation reminder.
- **FR04** A duplicate match is a warning, not proof. "Confirm & register" stays disabled until the reviewer ticks *"I reviewed the possible match and confirmed this is a different person."* or chooses *Review & use existing patient*.
- **FR07** Demographic corrections need a reason; the change history shows actor, time, old → new and reason. Patient ID is locked.
- **FR08** Only doctors write notes. Receptionists see clinical entries read-only ("Clinical entries · read-only"). Administrators do not see clinical notes.
- **FR09** Role matrix (DESIGN.md §7) is enforced in the service layer and in navigation.
- **FR12** Clear validation messages, e.g. "Enter +233 followed by 9 digits."
- **NFR03** Footer always shows "Confidential records · Access only for assigned duties".

---

## 8. Definition of done

- [ ] Matches the PNG at 1440; usable at 390
- [ ] Tokens + `components/ui` only; exact copy
- [ ] Empty, error, denied and success states handled
- [ ] Writes go through `service.ts` with a permission check
- [ ] Keyboard and screen-reader usable
- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm build` pass

---

## 9. Don'ts

- Don't use real patient data. Ever.
- Don't overwrite or delete clinical notes or audit entries.
- Don't add libraries outside LIBRARY.md without asking.
- Don't make large unrelated refactors during a feature task.

## 10. When unsure

Ask a short, specific question — especially about clinical or access rules. For pure visual details the PNG doesn't settle, pick what is most consistent with DESIGN.md and note it in your summary.
