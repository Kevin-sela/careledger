"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, CircleHelp, LogOut, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { StaffAccount } from "@/lib/types";
import { ROLE_LABEL } from "@/lib/rbac";
import { signOut } from "@/lib/data/service";
import { Avatar } from "@/components/ui/Misc";
import { Badge } from "@/components/ui/Badge";
import { breadcrumb } from "./nav";

export function TopBar({ me, onMenu }: { me: StaffAccount; onMenu: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const [parent, current] = breadcrumb(path, me.role);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <header className="flex h-20 items-center gap-4 border-b border-line bg-surface px-4 sm:px-8 print:hidden">
      <button type="button" onClick={onMenu} className="-ml-1 rounded-control p-2 text-copy hover:bg-surface-muted lg:hidden" aria-label="Open navigation">
        <Menu className="size-5" strokeWidth={1.75} />
      </button>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-2 truncate text-body">
          <li className="hidden text-muted sm:block">{parent}</li>
          <li aria-hidden className="hidden text-subtle sm:block">
            /
          </li>
          <li aria-current="page" className="truncate font-medium text-ink">
            {current}
          </li>
        </ol>
      </nav>

      <Badge tone="neutral" className="hidden font-medium text-ink md:inline-flex">
        Demo · fictional patient data
      </Badge>
      <span aria-hidden className="hidden h-8 border-l border-line md:block" />

      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex items-center gap-3 rounded-control py-1 pr-1 pl-1 text-left hover:bg-surface-muted"
        >
          <Avatar name={me.fullName} />
          <span className="hidden sm:block">
            <span className="block text-body font-medium text-ink">{me.fullName}</span>
            <span className="block text-caption text-muted">{ROLE_LABEL[me.role]}</span>
          </span>
          <ChevronDown aria-hidden className="size-4.5 text-muted" strokeWidth={1.75} />
        </button>
        {open && (
          <div role="menu" className="absolute right-0 z-30 mt-2 w-60 rounded-card border border-line bg-surface p-1.5 shadow-pop">
            <div className="px-3 py-2">
              <p className="text-body font-medium text-ink">{me.fullName}</p>
              <p className="text-caption text-muted">
                {me.username} · {ROLE_LABEL[me.role]}
              </p>
            </div>
            <hr className="my-1 border-line" />
            <Link role="menuitem" href="/help" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-control px-3 py-2 text-body text-copy hover:bg-surface-muted">
              <CircleHelp aria-hidden className="size-4.5" strokeWidth={1.75} /> Help &amp; account support
            </Link>
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                signOut();
                router.replace("/login");
              }}
              className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-body text-copy hover:bg-surface-muted"
            >
              <LogOut aria-hidden className="size-4.5" strokeWidth={1.75} /> Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
