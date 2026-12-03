"use client";

import { useId, useState, type Ref } from "react";
import { cn } from "@/lib/cn";
import { controlClass, Select } from "./Field";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

interface Props {
  label: string;
  required?: boolean;
  value: string; // yyyy-MM-dd, or "" while incomplete
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
}

function split(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? { day: String(Number(m[3])), month: String(Number(m[2])), year: m[1]! } : { day: "", month: "", year: "" };
}

/**
 * Day / Month / Year in Ghanaian order (DD/MM/YYYY). Replaces the browser date picker, which shows the
 * device's format (often mm/dd/yyyy) and confused users in the pilot walkthrough.
 */
export function DateParts({ label, required, value, onChange, onBlur, error, inputRef }: Props) {
  const id = useId();
  const [parts, setParts] = useState(() => split(value));

  function update(next: Partial<typeof parts>) {
    const p = { ...parts, ...next };
    setParts(p);
    const complete = p.day && p.month && p.year.length === 4;
    // Always emit yyyy-MM-dd when complete — validation decides whether the date is real.
    onChange(complete ? `${p.year}-${p.month.padStart(2, "0")}-${p.day.padStart(2, "0")}` : p.day || p.month || p.year ? "incomplete" : "");
  }

  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <fieldset className="flex min-w-0 flex-col gap-2" aria-describedby={error ? errorId : hintId} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && onBlur?.()}>
      <legend className="mb-2 text-small font-medium text-ink">
        {label}
        {required && <span aria-hidden> *</span>}
      </legend>
      <div className="grid grid-cols-12 gap-2">
        <label className="col-span-3 flex flex-col gap-1">
          <span className="text-caption text-muted">Day</span>
          <input
            ref={inputRef}
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            placeholder="DD"
            value={parts.day}
            aria-invalid={Boolean(error)}
            onChange={(e) => update({ day: e.target.value.replace(/\D/g, "").slice(0, 2) })}
            className={cn(controlClass, "h-12")}
          />
        </label>
        <label className="col-span-5 flex flex-col gap-1">
          <span className="text-caption text-muted">Month</span>
          <Select value={parts.month} aria-invalid={Boolean(error)} onChange={(e) => update({ month: e.target.value })}>
            <option value="">Month</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={String(i + 1)}>
                {m}
              </option>
            ))}
          </Select>
        </label>
        <label className="col-span-4 flex flex-col gap-1">
          <span className="text-caption text-muted">Year</span>
          <input
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder="YYYY"
            value={parts.year}
            aria-invalid={Boolean(error)}
            onChange={(e) => update({ year: e.target.value.replace(/\D/g, "").slice(0, 4) })}
            className={cn(controlClass, "h-12")}
          />
        </label>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-small text-danger">
          {error}
        </p>
      ) : (
        <p id={hintId} className="text-caption text-muted">
          For example 14 August 1992.
        </p>
      )}
    </fieldset>
  );
}
