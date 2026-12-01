"use client";

import { useActionState } from "react";
import { login } from "@/actions/auth";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  const emailError = state?.errors?.email?.[0];
  const passwordError = state?.errors?.password?.[0];

  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="next" value={next} />

      {/* Announced by screen readers when it appears */}
      <div role="alert" aria-live="assertive">
        {state?.message ? <p className="text-sm text-danger">{state.message}</p> : null}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? "email-error" : undefined}
          className="mt-1 block h-11 w-full rounded-md border border-border bg-background px-3"
        />
        {emailError ? (
          <p id="email-error" className="mt-1 text-sm text-danger">
            {emailError}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={passwordError ? true : undefined}
          aria-describedby={passwordError ? "password-error" : undefined}
          className="mt-1 block h-11 w-full rounded-md border border-border bg-background px-3"
        />
        {passwordError ? (
          <p id="password-error" className="mt-1 text-sm text-danger">
            {passwordError}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        aria-disabled={pending}
        className="h-11 w-full rounded-md bg-foreground font-medium text-background disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
