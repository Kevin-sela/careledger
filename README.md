# CareLedger — Patient registration & records

Hospital Management System module (AIT · Group 5 · Software Engineering CAC). Built from the 8 screens in `designs/` and the Group 5 SRS.

**Demo only — fictional patient data.** Records are stored in the browser (`localStorage`); use *Help → Reset demo data* to restore the seed.

## Demo accounts (password `CareLedger2026`)
| Username | Role |
|---|---|
| akosua.addo / esi.aidoo | Receptionist |
| daniel.osei / akua.agyeman | Doctor |
| nana.adu | Administrator |

## Run
```bash
pnpm install
pnpm dev     # http://localhost:3000
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

See `AGENTS.md`, `DESIGN.md` and `LIBRARY.md` for how the project is built.
