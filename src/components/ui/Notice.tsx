import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  muted: { box: "bg-surface-muted border-line", icon: "text-muted", title: "text-ink", body: "text-muted" },
  info: { box: "bg-primary-soft border-transparent", icon: "text-primary", title: "text-primary", body: "text-primary" },
  success: { box: "bg-success-soft border-transparent", icon: "text-success", title: "text-success", body: "text-success" },
  danger: { box: "bg-danger-soft border-transparent", icon: "text-danger", title: "text-danger", body: "text-danger" },
};

interface NoticeProps {
  icon?: LucideIcon;
  title?: ReactNode;
  children?: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
  role?: "status" | "alert";
}

export function Notice({ icon: Icon, title, children, tone = "muted", className, role }: NoticeProps) {
  const t = tones[tone];
  return (
    <div role={role} className={cn("flex gap-3 rounded-card border px-4 py-3.5", t.box, className)}>
      {Icon && <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", t.icon)} strokeWidth={1.75} />}
      <div className="min-w-0 text-small">
        {title && <p className={cn("font-medium", t.title)}>{title}</p>}
        {children && <div className={cn(title && "mt-0.5", t.body)}>{children}</div>}
      </div>
    </div>
  );
}
