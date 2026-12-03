"use client";

import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useCurrentStaff } from "@/lib/data/store";
import { HOME_ROUTE, ROLE_LABEL } from "@/lib/rbac";
import type { Role, StaffAccount } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";

/** Renders children only for allowed roles (FR09). The service layer re-checks every write. */
export function RoleGate({ roles, children }: { roles: Role[]; children: (me: StaffAccount) => ReactNode }) {
  const me = useCurrentStaff();
  if (!me) return null;
  if (!roles.includes(me.role)) {
    return (
      <Card className="mx-auto max-w-lg px-6 py-10 text-center">
        <ShieldAlert aria-hidden className="mx-auto size-8 text-muted" strokeWidth={1.5} />
        <h1 className="mt-4 text-title text-ink">Access not granted</h1>
        <p className="mt-2 text-body text-muted">
          The {ROLE_LABEL[me.role].toLowerCase()} role can&apos;t open this page. Contact your hospital administrator if you need access.
        </p>
        <ButtonLink href={HOME_ROUTE[me.role]} className="mt-6">
          Go to my workspace
        </ButtonLink>
      </Card>
    );
  }
  return <>{children(me)}</>;
}
