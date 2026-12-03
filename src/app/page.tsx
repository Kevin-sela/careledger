"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCurrentStaff } from "@/lib/data/store";
import { HOME_ROUTE } from "@/lib/rbac";
import { useHydrated } from "@/components/layout/useHydrated";

export default function Home() {
  const hydrated = useHydrated();
  const me = useCurrentStaff();
  const router = useRouter();

  useEffect(() => {
    if (hydrated) router.replace(me ? HOME_ROUTE[me.role] : "/login");
  }, [hydrated, me, router]);

  return null;
}
