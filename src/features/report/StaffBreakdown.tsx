import type { StaffAccount } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/Misc";
import { cn } from "@/lib/cn";

interface Props {
  breakdown: { staff: StaffAccount | undefined; count: number }[];
  className?: string;
}

export function StaffBreakdown({ breakdown, className }: Props) {
  const total = breakdown.reduce((n, b) => n + b.count, 0);
  return (
    <Card className={cn("p-5", className)}>
      <CardHeader title="Staff breakdown" />
      {breakdown.length === 0 ? (
        <p className="mt-4 text-small text-muted">No registrations to break down.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {breakdown.map((b) => (
            <li key={b.staff?.id ?? "unknown"} className="grid grid-cols-12 items-center gap-4 text-body">
              <span className="col-span-4 truncate text-ink">{b.staff?.fullName ?? "Unknown"}</span>
              <span className="col-span-7">
                <ProgressBar value={b.count} max={total} label={`${b.staff?.fullName ?? "Unknown"}: ${b.count} of ${total}`} />
              </span>
              <span className="col-span-1 text-right text-ink tabular-nums">{b.count}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
