"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ClipboardList, FolderSearch, Plus, Repeat, Search, UserPlus } from "lucide-react";
import type { StaffAccount } from "@/lib/types";
import { useData } from "@/lib/data/store";
import { todayStats } from "@/lib/selectors";
import { firstName, formatTime, formatWeekdayDate, greeting, plural } from "@/lib/format";
import { ButtonLink, Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Table, THead, TH, TR, TD } from "@/components/ui/Table";
import { PageHeader } from "@/components/ui/Misc";
import { Input } from "@/components/ui/Field";
import banner from "../../../public/images/dashboard-banner.png";

export function ReceptionDashboard({ me }: { me: StaffAccount }) {
  const patients = useData((s) => s.patients);
  const visits = useData((s) => s.visits);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const now = new Date();
  const stats = todayStats(patients, visits, now);

  function search(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    const by = /^pt-/i.test(q) ? "number" : /^[+\d\s]{3,}$/.test(q) ? "telephone" : "name";
    router.push(q ? `/patients?by=${by}&q=${encodeURIComponent(q)}` : "/patients");
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`${greeting(now)}, ${firstName(me.fullName)}`}
        subtitle={`${formatWeekdayDate(now)} · Reception overview as of ${formatTime(now)} GMT`}
        actions={
          <ButtonLink href="/patients/register">
            <Plus aria-hidden strokeWidth={1.75} /> Register patient
          </ButtonLink>
        }
      />

      <div className="relative hidden h-30 overflow-hidden rounded-card sm:block">
        <Image src={banner} alt="" fill priority sizes="(min-width: 1024px) 1150px, 100vw" className="object-cover" placeholder="blur" />
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="New registrations today" value={stats.registeredToday.length} icon={UserPlus} />
        <StatCard label="Visits recorded today" value={stats.visitsToday} icon={ClipboardList} />
        <StatCard label="Returning visits today" value={stats.returningToday} icon={Repeat} />
        <StatCard label="Total patient records" value={stats.total} icon={FolderSearch} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="overflow-hidden lg:col-span-8">
          <CardHeader title="Recent new registrations" className="px-5 py-5" />
          {stats.registeredToday.length === 0 ? (
            <div className="border-t border-line px-5 py-10 text-center">
              <p className="text-body text-ink">No new registrations yet today.</p>
              <p className="mt-1 text-small text-muted">Search first, then register patients who don&apos;t have a record.</p>
            </div>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Patient</TH>
                  <TH>Patient number</TH>
                  <TH>Registered</TH>
                  <TH>
                    <span className="sr-only">Action</span>
                  </TH>
                </tr>
              </THead>
              <tbody>
                {stats.registeredToday.slice(0, 5).map((p) => (
                  <TR key={p.patientNo}>
                    <TD className="font-medium text-ink">{p.fullName}</TD>
                    <TD className="text-muted">{p.patientNo}</TD>
                    <TD className="text-muted">{formatTime(p.registeredAt)}</TD>
                    <TD>
                      <Link href={`/patients/${p.patientNo}`} className="inline-flex items-center gap-1 text-primary hover:underline">
                        Open record <ArrowRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                        <span className="sr-only">for {p.fullName}</span>
                      </Link>
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
          <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-4 text-small">
            <span className="text-muted">
              {stats.registeredToday.length > 5
                ? `Showing 5 of ${stats.registeredToday.length} registrations today`
                : `Showing all ${plural(stats.registeredToday.length, "registration")} today`}
            </span>
            <Link href="/patients" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
              Search all patients <ArrowRight aria-hidden className="size-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-4">
          <Card className="p-5">
            <CardHeader title="Start with the right record" subtitle="Search by name, patient number or telephone." />
            <form onSubmit={search} role="search" className="mt-5 flex flex-col items-start gap-4">
              <div className="relative w-full">
                <Search aria-hidden className="absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted" strokeWidth={1.75} />
                <label htmlFor="quick-search" className="sr-only">
                  Find a patient
                </label>
                <Input id="quick-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a patient…" className="pl-10" />
              </div>
              <Button type="submit" variant="secondary">
                <Search aria-hidden className="text-primary" strokeWidth={1.75} /> Search patients
              </Button>
            </form>
          </Card>

          <Card className="p-5">
            <CardHeader title="Today's visits" />
            <dl className="mt-5 flex flex-col gap-4 text-body">
              <div className="flex items-center justify-between">
                <dt className="text-copy">In progress</dt>
                <dd>
                  <Badge tone="info">{plural(stats.inProgress, "visit")}</Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-copy">Completed</dt>
                <dd>
                  <Badge tone="success">{plural(stats.completed, "visit")}</Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-5">
                <dt className="font-medium text-ink">Total visits recorded</dt>
                <dd className="text-card-title text-ink tabular-nums">{stats.visitsToday}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
