"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CircleHelp, LogOut } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Role } from "@/lib/types";
import { signOut } from "@/lib/data/service";
import { Logo } from "./Logo";
import { NAV } from "./nav";

const itemClass = "flex h-11 items-center gap-2.5 rounded-control px-3 text-body transition-colors";

export function Sidebar({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const path = usePathname();
  const router = useRouter();

  return (
    <nav aria-label="Workspace" className="flex h-full flex-col bg-surface px-4 pt-7 pb-5">
      <Link href="/" onClick={onNavigate} className="rounded-control">
        <Logo />
        <span className="sr-only">Home</span>
      </Link>

      <p className="mt-10 mb-2 text-micro uppercase tracking-wide text-muted">Workspace</p>
      <ul className="flex flex-col gap-1.5">
        {NAV[role].map((item) => {
          const active = item.match(path);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(itemClass, active ? "bg-primary-soft font-medium text-primary" : "text-copy hover:bg-surface-muted")}
              >
                <item.icon aria-hidden className="size-5" strokeWidth={1.75} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto">
        <Link
          href="/help"
          onClick={onNavigate}
          aria-current={path === "/help" ? "page" : undefined}
          className={cn(itemClass, "px-0", path === "/help" ? "text-primary" : "text-copy hover:text-ink")}
        >
          <CircleHelp aria-hidden className="size-5" strokeWidth={1.75} />
          Help &amp; account support
        </Link>
        <hr className="my-3 border-line" />
        <button
          type="button"
          onClick={() => {
            signOut();
            router.replace("/login");
          }}
          className={cn(itemClass, "w-full px-0 text-copy hover:text-ink")}
        >
          <LogOut aria-hidden className="size-5" strokeWidth={1.75} />
          Sign out
        </button>
        <p className="mt-3 text-caption text-subtle">CareLedger · Single-hospital workspace</p>
      </div>
    </nav>
  );
}
