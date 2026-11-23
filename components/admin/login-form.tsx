"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";

import { signIn, type SignInState } from "@/app/admin/auth-actions";

const initial: SignInState = {};

export function LoginForm({ forbidden }: { forbidden: boolean }) {
  const [state, action, pending] = useActionState(signIn, initial);

  return (
    <form action={action} className="mt-8 flex flex-col gap-4">
      {forbidden ? (
        <p className="border-brand-sky bg-brand-sky-soft text-brand-ink rounded-xl border px-3 py-3 text-sm leading-relaxed">
          That account signed in, but it is not on the admin list. Add the
          email to ADMIN_EMAILS, or sign in with an allowed account.
        </p>
      ) : null}
      {state.error ? (
        <p role="alert" className="text-destructive text-sm font-medium">
          {state.error}
        </p>
      ) : null}
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className="border-brand-mist h-11 rounded-xl border bg-white px-3 text-base font-normal"
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="border-brand-mist h-11 rounded-xl border bg-white px-3 text-base font-normal"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="bg-brand-ink mt-2 inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-white disabled:opacity-70"
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  );
}
