import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 34 34" aria-hidden className={cn("size-8.5 shrink-0", className)}>
      <rect width="34" height="34" rx="8" className="fill-primary" />
      <path
        d="M14 8.5h6a1 1 0 0 1 1 1V13h3.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H21v3.5a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V21H9.5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1H13V9.5a1 1 0 0 1 1-1Z"
        fill="none"
        className="stroke-surface"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <div className="leading-none">
        <p className="text-card-title font-semibold tracking-tight text-ink">CareLedger</p>
        <p className="mt-1 text-micro uppercase tracking-wide text-muted">Patient records</p>
      </div>
    </div>
  );
}
