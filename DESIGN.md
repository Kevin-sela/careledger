# DESIGN.md — CareLedger

> Source of truth for how CareLedger looks, feels and reads. Values were taken from the 8 screen designs in `/designs`.
> When the designs and this file disagree, **the designs win** — update this file in the same change.

---

## 1. Who it's for, and the feeling

Hospital staff (reception, doctors, administrators) in a single Ghanaian hospital, often at a busy front desk on a shared workstation.

- **Clinical and calm.** Cool light-grey canvas, white cards, one blue for action.
- **Accountable.** Every change shows who, when and why. Read-only states are labelled.
- **Confidential.** Privacy reminders are part of the layout (login notice, footer).
- **Local.** +233 phone numbers, Ghanaian names and places, GMT times, dates like `05 Nov 2026`.

---

## 2. Color tokens

Defined once in `src/app/globals.css` under `@theme`. Never hard-code hex in components.

| Token | Hex | Used for |
|---|---|---|
| `canvas` | `#F3F6F9` | Page background behind cards |
| `surface` | `#FFFFFF` | Cards, sidebar, top bar, inputs |
| `surface-muted` | `#F6F8FA` | Table header row, info panels, notice boxes, compare-diff box |
| `ink` | `#17212F` | Headings, strong values |
| `copy` | `#2D3846` | Body text, table cell names |
| `muted` | `#5F6B7A` | Labels, meta text, captions |
| `subtle` | `#8A94A2` | Table column headers, footer, tertiary text |
| `line` | `#E3E8EE` | Card borders, dividers, input borders |
| `line-strong` | `#CDD5DF` | Hovered input border, secondary button border |
| `primary` | `#1F66D6` | Primary buttons, links ("Open record →"), active nav text/icon, focus ring, chart bars |
| `primary-hover` | `#1854B5` | Primary hover |
| `primary-soft` | `#EAF1FD` | Active nav item fill, "In progress" badge, active segmented tab, step chip, clinical-access notice |
| `success` | `#1E7A55` | "Enabled", "Allowed", "Saved", "Completed" step check, checklist ticks |
| `success-soft` | `#E5F4EC` | Success badge fill, "What this report counts" panel, Demo badge (admin) |
| `danger` | `#C2352B` | Field error text + border |
| `danger-soft` | `#FBEAE8` | Destructive notice fill |
| `neutral-soft` | `#EEF1F4` | Neutral badges ("Completed", "Disabled", "Draft", "Telephone updated") |

Rules
- **Blue is for action.** One primary button per region; others are white secondary buttons with a border.
- **Green means enabled / allowed / saved.** Never use green for generic decoration.
- Status is always written in words, never colour alone.
- Body text must meet WCAG AA on `canvas` and `surface`.

---

## 3. Typography

One family: **Inter** (via `next/font`). Headings are **regular weight (400)** — the designs rely on size, not boldness.

| Token | Size / line-height | Weight | Example |
|---|---|---|---|
| `display` | 30/38 | 400 | "Good morning, Akosua", "Search patients", "Welcome back" |
| `title` | 24/32 | 400 | Patient name in header card "Ama Mensah" |
| `card-title` | 17/24 | 400 | "Recent new registrations", "Visit history" |
| `stat` | 32/40 | 400 | "5", "130", "08:12" |
| `body` | 14/22 | 400 | Default |
| `body-strong` | 14/22 | 500 | Names in tables, values in detail lists |
| `small` | 13/20 | 400 | Meta "V-2026-0208 · Returning visit · Dr. Daniel Osei" |
| `label` | 13/18 | 500 | Form labels "Full name *" |
| `caption` | 12/16 | 400 | Footer, helper text |
| `table-head` | 11/16 | 500, UPPERCASE, 0.04em | "PATIENT NUMBER" |
| `eyebrow` | 11/16 | 500, UPPERCASE | Sidebar "WORKSPACE" |

Copy voice: short, plain, sentence case, no exclamation marks. Headlines have **no** trailing period ("Welcome back", "Register patient").

---

## 4. Spacing, radius, elevation, layout

- 4-pt spacing. Card padding **24px**. Gap between cards **24px** (16 on stats row). Field gap **20px**, label → input **8px**.
- Radius: cards **12px**, inputs/buttons **8px**, badges **6px**, avatars full circle, login photo **24px**.
- Elevation: flat. Cards = 1px `line` border, no shadow. Only menus/dialogs get `0 8px 24px rgb(23 33 47 / 0.10)`.
- Inputs 44–48px tall, 12–16px horizontal padding, 1px `line` border, focus = `primary` border + 3px ring at 20%.

### Layout
- **Sidebar** fixed **224px**, white, right border. Logo top; eyebrow "WORKSPACE"; nav items 44px tall radius 8 (active = `primary-soft` fill + `primary` text/icon); bottom: Help & account support, divider, Sign out, caption "CareLedger · Single-hospital workspace".
- **Top bar** 80px, white, bottom border: breadcrumb left ("Patient management / Dashboard"); right: Demo badge, divider, avatar (initials, `primary-soft` circle) + name + role, chevron menu.
- **Content** padding 32px, max width ~1152px. Page header: display title + muted subtitle left, actions right.
- **Footer** row: "Confidential records · Access only for assigned duties" left, "05 Nov 2026 · GMT" right, caption `subtle`.
- **Detail pages** use a 7/5 split (form or details left, side panels right).
- **≤ 1024px**: sidebar collapses to a slide-in menu; grids stack to one column; tables scroll horizontally inside their card.

---

## 5. Components (`src/components/ui`)

| Component | Spec |
|---|---|
| **Button** | `primary` (blue fill, white text, optional leading icon), `secondary` (white, `line-strong` border, ink text), `ghost`, `link` (blue text, trailing `→`). Sizes `md` 44px, `sm` 36px. Disabled = `neutral-soft` fill + `subtle` text. |
| **Input / Textarea / Select** | Label above, `*` for required, helper text below in `muted` 12/13px, error text in `danger` with red border. Search inputs have a leading magnifier and a trailing ✕ clear. |
| **Card** | White, 1px border, radius 12, optional header row (card-title + sub + right slot). |
| **StatCard** | Label (14 body-strong-ish), icon top-right in `primary`, big `stat` number, optional caption. |
| **Badge** | Radius 6, 12/16 medium, 2×8 padding. Tones: `neutral`, `info` (primary-soft/primary), `success`, `outline` (white with border: "Unsaved", "Review required", "Administrator access", "Draft"). |
| **DataTable** | Header row `surface-muted` with `table-head` text; rows ~62px, divider `line`; last column a blue link action. Footer: "1–6 of 42 matching patients" left, pagination right (Previous · 1 2 3 … 7 · Next). |
| **SegmentedTabs** | Text tabs; selected = `primary-soft` fill + `primary` text, radius 6 ("Name · Patient number · Telephone"). |
| **Stepper** | Horizontal in a card: done = green check + green text; current = `primary-soft` chip "2 · Review possible matches"; todo = muted "3 · Confirm registration"; chevrons between. |
| **Notice** | `surface-muted` or `primary-soft` box radius 8–12 with 20px outline icon, bold title + muted line. Used for login security notice, "Disabled accounts cannot sign in", "Clinical access", "What this report counts" (success tone). |
| **Timeline item** | Icon tile (clipboard in `primary-soft`), bold date · time, meta line, description, link; status badge right. |
| **Avatar** | Initials in a `primary-soft` circle (top bar 36px) or rounded square 64px (patient header, `surface-muted`). |
| **ProgressBar** | Staff breakdown bar: track `primary-soft`, fill `primary`, radius full, 8px tall. |
| **Dialog** | White, radius 12, shadow, used for demographic correction (requires a reason). |
| **Toast** | Ink text on white with border, bottom-right. Neutral, short: "Patient registered · PT-2026-0131". |

Icons: **lucide-react**, 1.75 stroke, 20px default (18 inside buttons).

Logo: blue (`primary`) rounded square 34px with a white outlined medical cross, wordmark "CareLedger" 20/600 ink, tagline "PATIENT RECORDS" 10px caps `muted`.

---

## 6. Voice & formatting

- Plain, procedural, no jokes. Always say what happens next ("Use this record without registering again.").
- Dates: `05 Nov 2026` (tables/meta), `5 November 2026` (report headings), `Thursday, 5 November 2026` (dashboard greeting line).
- Time: 24-hour `09:20`, zone shown as `GMT`.
- Date + time: `05 Nov 2026 · 09:20`. Age: `14 Aug 1990 · 36 years`.
- Phone: `+233 24 123 4567` (display), stored E.164 `+233241234567`.
- Separator: middle dot ` · `.
- Greeting by time of day: Good morning (< 12:00), Good afternoon (< 17:00), Good evening.

---

## 7. Role permissions (shown on Manage staff, enforced in code)

| Permission | Receptionist | Doctor | Administrator |
|---|---|---|---|
| Search / view demographics | Allowed | Allowed | Not granted |
| Register / correct demographics | Allowed | Not granted | Not granted |
| Clinical notes & diagnoses | Read only | Read / write | Not granted |
| Demographic change history | View | Not granted | Not granted |
| Manage staff & roles | Not granted | Not granted | Allowed |
| Daily registration reports | Not granted | Not granted | Allowed |

Receptionists can also **record a visit** (check a patient in) — this is what creates the visits doctors consult on.

---

## 8. Screen inventory → routes

| Route | Design | Roles |
|---|---|---|
| `/login` | Staff login.png | public |
| `/dashboard` | Receptionist dashboard.png | Receptionist |
| `/patients` | Search patients.png | Receptionist, Doctor |
| `/patients/register` | Register patient · duplicate review.png | Receptionist |
| `/patients/[patientNo]` | Patient details and demographic history.png | Receptionist, Doctor |
| `/consult` | (derived) open visits queue | Doctor |
| `/visits/[visitId]` | Doctor consultation.png | Doctor (write), Receptionist (read-only) |
| `/admin/staff` | Administrator manage staff.png | Administrator |
| `/admin/report` | Administrator daily registration report.png | Administrator |
| `/help` | (derived) help & account support | all |

Home after sign-in: Receptionist → `/dashboard`, Doctor → `/consult`, Administrator → `/admin/staff`.
