import Link from "next/link";
import { ArrowRight, SearchX } from "lucide-react";
import type { Patient } from "@/lib/types";
import { SORT_LABEL, type SortKey } from "@/lib/selectors";
import { formatDate, formatDateOnly, formatPhone } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { Pagination } from "@/components/ui/Pagination";
import { ButtonLink } from "@/components/ui/Button";

interface Props {
  rows: Patient[];
  last: Map<string, string>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  sort: SortKey;
  query: string;
  canRegister: boolean;
  onSort: (s: SortKey) => void;
  onPage: (p: number) => void;
}

export function PatientResults({ rows, last, total, page, pageSize, totalPages, sort, query, canRegister, onSort, onPage }: Props) {
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(page * pageSize, total);

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
        <h2 className="text-card-title text-ink">Patient results</h2>
        <label className="flex items-center gap-1 text-small text-muted">
          <span>Sort:</span>
          <select value={sort} onChange={(e) => onSort(e.target.value as SortKey)} className="cursor-pointer rounded-control bg-transparent py-1 pr-1 text-small text-muted hover:text-ink">
            {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {SORT_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center border-t border-line px-6 py-14 text-center">
          <SearchX aria-hidden className="size-8 text-subtle" strokeWidth={1.5} />
          <p className="mt-4 text-body font-medium text-ink">No matching patients{query && ` for “${query}”`}</p>
          <p className="mt-1 max-w-sm text-small text-muted">Check the spelling, try the patient number or telephone, or clear the gender filter.</p>
          {canRegister && (
            <ButtonLink href="/patients/register" variant="secondary" className="mt-5">
              Register a new patient
            </ButtonLink>
          )}
        </div>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Patient name</TH>
              <TH>Patient number</TH>
              <TH>Date of birth</TH>
              <TH>Gender</TH>
              <TH>Telephone</TH>
              <TH>Last visit</TH>
              <TH>
                <span className="sr-only">Action</span>
              </TH>
            </tr>
          </THead>
          <tbody>
            {rows.map((p) => {
              const lv = last.get(p.patientNo);
              return (
                <TR key={p.patientNo}>
                  <TD className="font-medium text-ink">{p.fullName}</TD>
                  <TD className="text-muted">{p.patientNo}</TD>
                  <TD className="text-muted">{formatDateOnly(p.dateOfBirth)}</TD>
                  <TD className="text-muted">{p.gender}</TD>
                  <TD className="whitespace-nowrap text-muted">{formatPhone(p.telephone)}</TD>
                  <TD className="text-muted">{lv ? formatDate(lv) : "—"}</TD>
                  <TD>
                    <Link href={`/patients/${p.patientNo}`} className="inline-flex items-center gap-1 whitespace-nowrap text-primary hover:underline">
                      Open record <ArrowRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                      <span className="sr-only">for {p.fullName}</span>
                    </Link>
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </Table>
      )}

      {total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-6 py-4">
          <p className="text-small text-muted" aria-live="polite">
            {from}–{to} of {total} matching {total === 1 ? "patient" : "patients"}
          </p>
          <Pagination page={page} totalPages={totalPages} onChange={onPage} />
        </div>
      )}
    </Card>
  );
}
