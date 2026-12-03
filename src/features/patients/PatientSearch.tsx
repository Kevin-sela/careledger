"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Plus, Search, X } from "lucide-react";
import type { Gender, StaffAccount } from "@/lib/types";
import { can } from "@/lib/rbac";
import { useData } from "@/lib/data/store";
import { searchPatients, SORT_LABEL, type SearchBy, type SortKey } from "@/lib/selectors";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { PageHeader, SegmentedTabs } from "@/components/ui/Misc";
import { PatientResults } from "./PatientResults";

const PAGE_SIZE = 6;
const BY: { value: SearchBy; label: string; field: string; placeholder: string }[] = [
  { value: "name", label: "Name", field: "Patient name", placeholder: "e.g. Ama Mensah" },
  { value: "number", label: "Patient number", field: "Patient number", placeholder: "e.g. PT-2026-0104" },
  { value: "telephone", label: "Telephone", field: "Telephone", placeholder: "e.g. +233 24 123 4567" },
];

function readParams(sp: URLSearchParams) {
  const by = (["name", "number", "telephone"] as const).find((b) => b === sp.get("by")) ?? "name";
  const gender = sp.get("gender") === "Female" || sp.get("gender") === "Male" ? (sp.get("gender") as Gender) : "all";
  const sort = (Object.keys(SORT_LABEL) as SortKey[]).find((k) => k === sp.get("sort")) ?? "registered-desc";
  const page = Math.max(1, Number(sp.get("page")) || 1);
  return { by, q: sp.get("q") ?? "", gender, sort, page } as const;
}

export function PatientSearch({ me }: { me: StaffAccount }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const params = readParams(sp);
  const patients = useData((s) => s.patients);
  const visits = useData((s) => s.visits);

  const [draft, setDraft] = useState({ by: params.by, q: params.q, gender: params.gender });
  const [syncedKey, setSyncedKey] = useState(sp.toString());
  if (syncedKey !== sp.toString()) {
    setSyncedKey(sp.toString());
    setDraft({ by: params.by, q: params.q, gender: params.gender });
  }

  function update(next: Partial<Record<"by" | "q" | "gender" | "sort" | "page", string>>) {
    const u = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === "all" || (k === "page" && v === "1") || (k === "by" && v === "name") || (k === "sort" && v === "registered-desc")) u.delete(k);
      else u.set(k, v);
    }
    const s = u.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }

  const { rows, last } = searchPatients(patients, visits, params);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(params.page, totalPages);
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const active = BY.find((b) => b.value === draft.by)!;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Search patients"
        actions={
          can(me.role, "patients:write") && (
            <ButtonLink href="/patients/register">
              <Plus aria-hidden strokeWidth={1.75} /> Register patient
            </ButtonLink>
          )
        }
      />

      <Card className="p-6">
        <h2 className="text-card-title text-ink">Find a patient</h2>
        <div className="mt-5">
          <SegmentedTabs label="Search by" value={draft.by} options={BY} onChange={(by) => setDraft((d) => ({ ...d, by, q: "" }))} />
        </div>
        <form
          role="search"
          className="mt-6 flex flex-col gap-4 md:flex-row md:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            update({ by: draft.by, q: draft.q.trim(), gender: draft.gender, page: "1" });
          }}
        >
          <Field label={active.field} className="flex-1">
            {({ id }) => (
              <div className="relative">
                <Search aria-hidden className="absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted" strokeWidth={1.75} />
                <Input id={id} value={draft.q} onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value }))} placeholder={active.placeholder} className="px-10" inputMode={draft.by === "telephone" ? "tel" : "text"} />
                {draft.q && (
                  <button type="button" onClick={() => setDraft((d) => ({ ...d, q: "" }))} className="absolute top-1/2 right-2 -translate-y-1/2 rounded-control p-1.5 text-muted hover:text-ink" aria-label="Clear search text">
                    <X className="size-4.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            )}
          </Field>
          <Field label="Gender" className="md:w-52">
            {({ id }) => (
              <Select id={id} value={draft.gender} onChange={(e) => setDraft((d) => ({ ...d, gender: e.target.value as Gender | "all" }))}>
                <option value="all">All genders</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </Select>
            )}
          </Field>
          <Button type="submit" className="h-12">
            <Search aria-hidden strokeWidth={1.75} /> Search records
          </Button>
          <Button
            variant="secondary"
            className="h-12"
            onClick={() => {
              setDraft({ by: "name", q: "", gender: "all" });
              router.replace(pathname, { scroll: false });
            }}
          >
            Clear
          </Button>
        </form>
      </Card>

      <PatientResults
        rows={pageRows}
        last={last}
        total={rows.length}
        page={page}
        pageSize={PAGE_SIZE}
        totalPages={totalPages}
        sort={params.sort}
        query={params.q}
        canRegister={can(me.role, "patients:write")}
        onSort={(sort) => update({ sort, page: "1" })}
        onPage={(p) => update({ page: String(p) })}
      />
    </div>
  );
}
