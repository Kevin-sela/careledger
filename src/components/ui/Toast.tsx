"use client";

import { CheckCircle2, AlertCircle } from "lucide-react";
import { create } from "zustand";
import { cn } from "@/lib/cn";

interface ToastItem {
  id: number;
  message: string;
  tone: "neutral" | "error";
}

const useToasts = create<{ items: ToastItem[] }>(() => ({ items: [] }));
let next = 1;

export function toast(message: string, tone: ToastItem["tone"] = "neutral") {
  const id = next++;
  useToasts.setState((s) => ({ items: [...s.items, { id, message, tone }] }));
  setTimeout(() => useToasts.setState((s) => ({ items: s.items.filter((t) => t.id !== id) })), 4500);
}

export function Toaster() {
  const items = useToasts((s) => s.items);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end print:hidden">
      {items.map((t) => {
        const Icon = t.tone === "error" ? AlertCircle : CheckCircle2;
        return (
          <div key={t.id} role="status" className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-card border border-line bg-surface px-4 py-3 text-body text-ink shadow-pop">
            <Icon aria-hidden className={cn("size-5 shrink-0", t.tone === "error" ? "text-danger" : "text-success")} strokeWidth={1.75} />
            {t.message}
          </div>
        );
      })}
    </div>
  );
}
