import { cn } from "@/lib/cn";
import { Button } from "./Button";

function pages(current: number, total: number): (number | "…")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, 2, 3, current - 1, current, current + 1, total].filter((p) => p >= 1 && p <= total));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center gap-2">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)} className="disabled:bg-neutral-soft">
        Previous
      </Button>
      <ul className="flex items-center gap-1">
        {pages(page, totalPages).map((p, i) =>
          p === "…" ? (
            <li key={`gap-${i}`} className="px-1 text-body text-muted" aria-hidden>
              …
            </li>
          ) : (
            <li key={p}>
              <button
                type="button"
                onClick={() => onChange(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                className={cn("min-w-7 rounded-badge px-1.5 py-0.5 text-body", p === page ? "bg-primary-soft font-medium text-primary" : "text-muted hover:text-ink")}
              >
                {p}
              </button>
            </li>
          ),
        )}
      </ul>
      <Button variant="secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)} className="disabled:bg-neutral-soft">
        Next
      </Button>
    </nav>
  );
}
