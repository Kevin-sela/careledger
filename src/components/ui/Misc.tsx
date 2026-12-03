import { Check, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

export function Avatar({ name, size = "sm", className }: { name: string; size?: "sm" | "lg"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-medium",
        size === "sm" ? "size-9 rounded-full bg-primary-soft text-small text-primary" : "size-16 rounded-card bg-surface-muted text-title text-ink",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function SegmentedTabs<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-badge px-2.5 py-1 text-body font-medium transition-colors",
            value === o.value ? "bg-primary-soft text-primary" : "text-ink hover:bg-surface-muted",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export interface Step {
  label: string;
  state: "done" | "current" | "todo";
}

export function Stepper({ steps }: { steps: Step[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card border border-line bg-surface px-4 py-3.5">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-4" aria-current={s.state === "current" ? "step" : undefined}>
          {s.state === "done" && (
            <span className="flex items-center gap-2 text-body text-success">
              <span className="flex size-4.5 items-center justify-center rounded-full border-[1.5px] border-success">
                <Check className="size-3" strokeWidth={2.5} aria-hidden />
              </span>
              {s.label}
              <span className="sr-only"> (completed)</span>
            </span>
          )}
          {s.state === "current" && <span className="rounded-badge bg-primary-soft px-2 py-1 text-small font-medium text-primary">{`${i + 1} · ${s.label}`}</span>}
          {s.state === "todo" && <span className="text-body text-muted">{`${i + 1} · ${s.label}`}</span>}
          {i < steps.length - 1 && <ChevronRight aria-hidden className="size-4.5 text-muted" strokeWidth={1.75} />}
        </li>
      ))}
    </ol>
  );
}

export function DetailItem({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-small text-muted">{label}</dt>
      <dd className="mt-1 text-body font-medium text-ink">{children}</dd>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-display text-ink">{title}</h1>
        {subtitle && <div className="mt-2 text-body text-muted">{subtitle}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3 print:hidden">{actions}</div>}
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-2 w-full rounded-full bg-primary-soft">
      <div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} />
    </div>
  );
}
