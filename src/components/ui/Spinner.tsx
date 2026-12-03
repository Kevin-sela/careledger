import { cn } from "@/lib/cn";

/** Circular loading indicator. Slows to a gentle pulse when the user prefers reduced motion. */
export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <span role={label ? "status" : undefined} className={cn("inline-flex items-center", className)}>
      <svg viewBox="0 0 24 24" aria-hidden className="size-5 motion-safe:animate-spin motion-reduce:animate-pulse">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
        <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
