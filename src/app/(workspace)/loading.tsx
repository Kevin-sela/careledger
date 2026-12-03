import { PageSkeleton } from "@/components/ui/Skeleton";

/** Shown by Next.js while a workspace route loads (lazy-loaded route chunks). */
export default function Loading() {
  return <PageSkeleton />;
}
