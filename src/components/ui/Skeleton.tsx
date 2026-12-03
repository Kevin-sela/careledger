import { cn } from "@/lib/cn";
import { Card } from "./Card";

/** A grey placeholder block. Pulses unless the user prefers reduced motion. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("rounded-control bg-neutral-soft motion-safe:animate-pulse", className)} />;
}

/** Placeholder for a page: header, stat cards and a table card — the shapes most workspace screens share. */
export function PageSkeleton({ stats = true, label = "Loading page…" }: { stats?: boolean; label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{label}</span>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="hidden h-11 w-40 sm:block" />
      </div>
      {stats && (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Card key={i} className="flex flex-col gap-5 p-5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-8 w-12" />
            </Card>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="flex flex-col gap-4 p-5 lg:col-span-8">
          <Skeleton className="h-5 w-48" />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 border-t border-line pt-4">
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="hidden h-4 w-16 sm:block" />
            </div>
          ))}
        </Card>
        <Card className="flex flex-col gap-4 p-5 lg:col-span-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-11 w-36" />
        </Card>
      </div>
    </div>
  );
}

/** Full-screen placeholder shown while the workspace restores the session (sidebar + top bar + page). */
export function WorkspaceSkeleton() {
  return (
    <div className="min-h-dvh lg:pl-56">
      <aside aria-hidden className="fixed inset-y-0 left-0 hidden w-56 flex-col gap-3 border-r border-line bg-surface px-4 pt-7 lg:flex">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-8.5" />
          <Skeleton className="h-5 w-28" />
        </div>
        <Skeleton className="mt-10 h-3 w-20" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
      </aside>
      <div aria-hidden className="flex h-20 items-center justify-between border-b border-line bg-surface px-4 sm:px-8">
        <Skeleton className="h-4 w-56" />
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="hidden h-4 w-28 sm:block" />
        </div>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <PageSkeleton label="Loading workspace…" />
      </main>
    </div>
  );
}

/** Placeholder for the login form while it loads. */
export function LoginSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading sign-in…</span>
      <Skeleton className="size-12 rounded-card" />
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-4 w-64" />
      <Skeleton className="mt-4 h-4 w-28" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="mt-4 h-12 w-full" />
    </div>
  );
}
