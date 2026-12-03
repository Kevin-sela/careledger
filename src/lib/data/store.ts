"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { buildSeed, type DemoData } from "./seed";

export const STORE_KEY = "careledger-demo-v1";

export const useData = create<DemoData>()(
  persist(() => buildSeed(), {
    name: STORE_KEY,
    version: 1,
    storage: createJSONStorage(() => localStorage),
  }),
);

interface SessionState {
  staffId: string | null;
}

export const useSession = create<SessionState>()(
  persist((): SessionState => ({ staffId: null }), {
    name: "careledger-session",
    storage: createJSONStorage(() => sessionStorage),
  }),
);

/** The signed-in staff account, or null. Disabled accounts are treated as signed out. */
export function useCurrentStaff() {
  const staffId = useSession((s) => s.staffId);
  const staff = useData((s) => s.staff);
  const me = staff.find((s) => s.id === staffId);
  return me && me.status === "enabled" ? me : null;
}

export function resetDemoData() {
  useData.setState(buildSeed(), true);
}
