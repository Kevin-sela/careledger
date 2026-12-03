"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, Shield, Stethoscope } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validation";
import { signIn, ServiceError } from "@/lib/data/service";
import { HOME_ROUTE } from "@/lib/rbac";
import type { Role } from "@/lib/types";
import { useCurrentStaff } from "@/lib/data/store";
import { SetNewPassword } from "./SetNewPassword";
import { Field, Input, Checkbox } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { DemoAccounts } from "./DemoAccounts";

const REMEMBER_KEY = "careledger-remember-username";

function readRemembered(): string {
  try {
    return localStorage.getItem(REMEMBER_KEY) ?? "";
  } catch {
    return "";
  }
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const current = useCurrentStaff();
  const [redirecting, setRedirecting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { username: "", password: "", remember: false } });

  useEffect(() => {
    const saved = readRemembered();
    if (saved) reset({ username: saved, password: "", remember: true });
  }, [reset]);

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    try {
      // Keep the spinner visible long enough to read as feedback; hashing alone takes a few milliseconds.
      const [me] = await Promise.all([signIn(values.username, values.password), new Promise((r) => setTimeout(r, 600))]);
      try {
        if (values.remember) localStorage.setItem(REMEMBER_KEY, me.username);
        else localStorage.removeItem(REMEMBER_KEY);
      } catch {
        /* storage unavailable — remembering is optional */
      }
      if (!me.mustChangePassword) {
        setRedirecting(true);
        goHome(me.role);
      }
    } catch (e) {
      setFormError(e instanceof ServiceError ? e.message : "Sign-in failed. Try again.");
    }
  }

  function goHome(role: Role) {
    const next = params.get("next");
    router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : HOME_ROUTE[role]);
  }

  const busy = isSubmitting || redirecting;

  if (current?.mustChangePassword) return <SetNewPassword me={current} onDone={() => goHome(current.role)} />;

  return (
    <div>
      <span className="flex size-12 items-center justify-center rounded-card bg-neutral-soft text-primary">
        <Stethoscope aria-hidden className="size-6" strokeWidth={1.75} />
      </span>
      <h1 className="mt-6 text-display text-ink">Welcome back</h1>
      <p className="mt-3 text-body text-muted">Sign in with your staff credentials.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 flex flex-col gap-5">
        {formError && (
          <Notice tone="danger" role="alert">
            {formError}
          </Notice>
        )}
        <Field label="Staff username" error={errors.username?.message}>
          {({ id, describedBy, invalid }) => <Input id={id} autoComplete="username" autoCapitalize="none" spellCheck={false} aria-describedby={describedBy} aria-invalid={invalid} {...register("username")} />}
        </Field>
        <Field label="Password" error={errors.password?.message}>
          {({ id, describedBy, invalid }) => (
            <div className="relative">
              <Input id={id} type={showPassword ? "text" : "password"} autoComplete="current-password" className="pr-12" aria-describedby={describedBy} aria-invalid={invalid} {...register("password")} />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-control p-2 text-muted hover:text-ink"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? <Eye className="size-5" strokeWidth={1.75} /> : <EyeOff className="size-5" strokeWidth={1.75} />}
              </button>
            </div>
          )}
        </Field>

        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-2.5 text-small text-muted">
            <Checkbox {...register("remember")} />
            Remember username
          </label>
          <details className="group relative text-small">
            <summary className="cursor-pointer list-none text-primary hover:underline">Forgot password?</summary>
            <p className="absolute right-0 z-10 mt-2 w-64 rounded-card border border-line bg-surface p-3 text-muted shadow-pop">
              Ask your hospital administrator to reset your password. They will share a temporary password securely.
            </p>
          </details>
        </div>

        <Button type="submit" disabled={busy} aria-busy={busy} className="h-12 disabled:bg-primary disabled:text-surface">
          {busy ? (
            <>
              <Spinner />
              {redirecting ? "Opening workspace…" : "Signing in…"}
            </>
          ) : (
            <>
              Sign in to workspace
              <ArrowRight aria-hidden strokeWidth={1.75} />
            </>
          )}
        </Button>

        <Notice icon={Shield} className="mt-1 border-transparent bg-neutral-soft">
          <span className="text-copy">Authorized staff only. Contact your hospital administrator for access.</span>
        </Notice>
        <p className="text-center text-caption text-copy">Protect patient confidentiality. Sign out when using a shared workstation.</p>
      </form>
      <DemoAccounts
        onPick={(username, password) => {
          setFormError(null);
          setValue("username", username, { shouldValidate: true });
          setValue("password", password, { shouldValidate: true });
        }}
      />
    </div>
  );
}
