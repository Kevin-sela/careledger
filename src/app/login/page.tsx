import type { Metadata } from "next";
import Image from "next/image";
import { Shield } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Suspense } from "react";
import { LoginSkeleton } from "@/components/ui/Skeleton";
import { LoginForm } from "@/features/auth/LoginForm";
import loginPhoto from "../../../public/images/login-reception.png";

export const metadata: Metadata = { title: "Staff login" };

export default function LoginPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="mx-auto flex min-h-dvh max-w-screen-xl flex-col px-4 py-8 sm:px-16 sm:py-12">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          <span className="inline-flex items-center gap-2 rounded-badge bg-neutral-soft px-2.5 py-1 text-caption font-medium text-ink">
            <Shield aria-hidden className="size-4" strokeWidth={1.75} />
            Demo · fictional patient data
          </span>
        </header>

        <main id="main" className="mt-10 grid flex-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="relative hidden aspect-5/8 overflow-hidden rounded-photo lg:col-span-5 lg:block">
            <Image src={loginPhoto} alt="Hospital reception desk with registration workstations" fill priority sizes="480px" className="object-cover" placeholder="blur" />
          </div>
          <div className="w-full max-w-md lg:col-span-6 lg:col-start-7 lg:mt-0">
            <Suspense fallback={<LoginSkeleton />}>
              <LoginForm />
            </Suspense>
          </div>
        </main>

        <footer className="mt-10 text-caption text-muted">AIT · Group 5 · Software Engineering CAC</footer>
      </div>
    </div>
  );
}
