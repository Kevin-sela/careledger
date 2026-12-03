# LIBRARY.md — CareLedger stack

> The approved libraries and how to use them. **Do not add a dependency that isn't on this list without asking.** Pin exact versions (`pnpm add -E`).

## 1. Shape of the repo

A **single Next.js app** — the project has 8 screens and one audience (staff), so a monorepo would be overhead.

```
hospital system/
├─ designs/        # PNG screen designs (read-only reference)
├─ public/images/  # login + dashboard photos (cropped from the designs)
├─ src/            # see AGENTS.md §4
├─ AGENTS.md  DESIGN.md  LIBRARY.md  CLAUDE.md
```

## 2. Core

| Concern | Library | Notes |
|---|---|---|
| Language | **TypeScript** (strict) | `strict`, `noUncheckedIndexedAccess` |
| Framework | **Next.js** (App Router) + **React 19** | Pages are client components because the demo data lives in the browser; layouts and static parts stay server components |
| Package manager | **pnpm** | |
| Hosting | **Vercel** | Zero-config Next.js deploy |

## 3. Styling & UI

| Concern | Library | Notes |
|---|---|---|
| CSS | **Tailwind CSS v4** (`@tailwindcss/postcss`) | Tokens in `src/app/globals.css` `@theme` |
| Class helpers | **clsx** + **tailwind-merge** (`cn()`), **class-variance-authority** | Button/Badge variants |
| Icons | **lucide-react** | 1.75 stroke |
| Font | **next/font** → Inter | |

Dialogs, menus and toasts are small in-house components in `components/ui` (no Radix needed for this scope).

## 4. Data & state

| Concern | Library | Notes |
|---|---|---|
| Demo backend state | **zustand** (+ `persist` middleware) | `src/lib/data/store.ts`; only the service layer writes to it |
| Validation | **zod** | Shared by forms and service layer |
| Forms | **react-hook-form** + **@hookform/resolvers** | Register, edit demographics, create staff, login |
| Dates | **date-fns** + **@date-fns/tz** | Locale `en-GB`, zone `Africa/Accra` |
| URL state | Next.js `useSearchParams` / `router.replace` | Search filters, pagination, report filters |

## 5. Quality

| Concern | Library |
|---|---|
| Lint | **ESLint** (`eslint-config-next`) |
| Unit tests | **Vitest** |

## 6. Not allowed

| Don't use | Use instead |
|---|---|
| MUI, Chakra, Bootstrap, Ant | Tailwind + `components/ui` |
| Redux | zustand |
| Moment / Day.js | date-fns |
| Formik | React Hook Form |
| Axios | `fetch` (when a real API arrives) |
| Real patient data | Seeded fictional data only |

## 7. Upgrading to a real backend

Replace `src/lib/data/service.ts` with calls to a server API (Next.js route handlers + Postgres via Vercel/Neon, bcrypt hashing, httpOnly session cookie). Keep function names and return types so UI code doesn't change.
