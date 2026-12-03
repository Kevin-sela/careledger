import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium transition-colors duration-150 ease-out disabled:pointer-events-none [&_svg]:size-4.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-surface hover:bg-primary-hover disabled:bg-neutral-soft disabled:text-subtle",
        secondary: "border border-line-strong bg-surface text-ink hover:bg-surface-muted disabled:text-subtle",
        ghost: "text-muted hover:bg-surface-muted hover:text-ink",
        link: "h-auto px-0 text-primary hover:text-primary-hover hover:underline underline-offset-4",
        danger: "bg-danger text-surface hover:opacity-90",
      },
      size: {
        md: "h-11 px-4 text-body",
        sm: "h-9 px-3 text-small",
        icon: "size-10",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ComponentProps<"button"> & Variants) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function ButtonLink({ className, variant, size, ...props }: ComponentProps<typeof Link> & Variants) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
