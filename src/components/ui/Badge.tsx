import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const badgeVariants = cva("inline-flex items-center whitespace-nowrap rounded-badge px-2 py-0.5 text-caption font-medium", {
  variants: {
    tone: {
      neutral: "bg-neutral-soft text-copy",
      info: "bg-primary-soft text-primary",
      success: "bg-success-soft text-success",
      outline: "border border-line bg-surface text-ink",
      danger: "bg-danger-soft text-danger",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export function Badge({ className, tone, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
