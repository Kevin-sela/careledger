import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  caption?: string;
}

export function StatCard({ label, value, icon: Icon, caption }: StatCardProps) {
  return (
    <Card className="flex min-h-30 flex-col justify-between px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-body text-ink">{label}</p>
        <Icon aria-hidden className="size-5 shrink-0 text-primary" strokeWidth={1.75} />
      </div>
      <div>
        <p className="mt-3 text-stat text-ink tabular-nums">{value}</p>
        {caption && <p className="mt-2 text-caption text-muted">{caption}</p>}
      </div>
    </Card>
  );
}
