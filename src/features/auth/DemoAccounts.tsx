"use client";

import { ArrowRight } from "lucide-react";
import { DEMO_PASSWORD } from "@/lib/data/seed";

const ACCOUNTS = [
  { username: "akosua.addo", name: "Akosua Addo", role: "Receptionist" },
  { username: "daniel.osei", name: "Dr. Daniel Osei", role: "Doctor" },
  { username: "nana.adu", name: "Nana Adu", role: "Administrator" },
];

/** Demo-only helper so assessors can try each role. Tapping an account fills the form. Remove before any real deployment. */
export function DemoAccounts({ onPick }: { onPick: (username: string, password: string) => void }) {
  return (
    <section aria-labelledby="demo-accounts" className="mt-8 rounded-card border border-dashed border-line-strong bg-surface px-4 py-4 text-small">
      <h2 id="demo-accounts" className="font-medium text-ink">
        Demo accounts
      </h2>
      <p className="mt-1 text-muted">
        Tap an account to fill the form, then sign in. Password for every account: <code className="rounded-badge bg-neutral-soft px-1.5 py-0.5 text-ink">{DEMO_PASSWORD}</code>
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {ACCOUNTS.map((a) => (
          <li key={a.username}>
            <button
              type="button"
              onClick={() => onPick(a.username, DEMO_PASSWORD)}
              className="flex w-full items-center justify-between gap-3 rounded-control border border-line px-3 py-2.5 text-left hover:border-primary hover:bg-primary-soft"
            >
              <span>
                <span className="block font-medium text-ink">{a.role}</span>
                <span className="text-caption text-muted">
                  {a.name} · <code>{a.username}</code>
                </span>
              </span>
              <ArrowRight aria-hidden className="size-4 text-primary" strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
