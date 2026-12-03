"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useCurrentStaff } from "@/lib/data/store";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useHydrated } from "./useHydrated";
import { WorkspaceSkeleton } from "@/components/ui/Skeleton";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const me = useCurrentStaff();
  const router = useRouter();
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (hydrated && (!me || me.mustChangePassword)) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [hydrated, me, router, path]);

  if (!hydrated || !me || me.mustChangePassword) {
    return <WorkspaceSkeleton />;
  }

  return (
    <div className="min-h-dvh lg:pl-56">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 border-r border-line lg:block print:hidden">
        <Sidebar role={me.role} />
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-overlay" onClick={() => setMenuOpen(false)} />
          <div className="relative h-full w-64 border-r border-line shadow-pop">
            <button type="button" onClick={() => setMenuOpen(false)} className="absolute top-3 right-3 z-10 rounded-control p-2 text-muted hover:bg-surface-muted" aria-label="Close navigation">
              <X className="size-5" strokeWidth={1.75} />
            </button>
            <Sidebar role={me.role} onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <TopBar me={me} onMenu={() => setMenuOpen(true)} />
      <main id="main" className={cn("mx-auto max-w-7xl px-4 py-8 sm:px-8")}>
        {children}
      </main>
      <footer className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pb-6 text-caption text-muted sm:px-8">
        <span>Confidential records · Access only for assigned duties</span>
        <span>{formatDate(new Date())} · GMT</span>
      </footer>
    </div>
  );
}
