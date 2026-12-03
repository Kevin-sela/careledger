import { Check } from "lucide-react";
import { ROLE_LABEL, ROLE_PREVIEW } from "@/lib/rbac";
import type { Role } from "@/lib/types";

export function RolePreview({ role }: { role: Role }) {
  const preview = ROLE_PREVIEW[role];
  return (
    <div className="rounded-control border border-line bg-surface-muted px-4 py-4">
      <p className="text-small font-medium text-ink">{ROLE_LABEL[role]} permission preview</p>
      <ul className="mt-3 flex flex-col gap-2">
        {preview.granted.map((g) => (
          <li key={g} className="flex items-center gap-2.5 text-small text-copy">
            <Check aria-hidden className="size-4 text-success" strokeWidth={2} />
            {g}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-small text-muted">{preview.none}</p>
    </div>
  );
}
