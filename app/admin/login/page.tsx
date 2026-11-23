import type { Metadata } from "next";
import Link from "next/link";

import { signOut } from "@/app/admin/auth-actions";
import { LoginForm } from "@/components/admin/login-form";
import { isAdminEmail } from "@/lib/admin-access";
import { getAuthUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const configured = isSupabaseConfigured();
  const user = configured ? await getAuthUser() : null;
  const blocked = query.error === "forbidden" || Boolean(user && !isAdminEmail(user.email));

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center px-5 py-16">
      <p className="text-brand-action font-display text-[0.75rem] font-semibold tracking-[0.16em] uppercase">
        JAIA Health
      </p>
      <h1 className="font-display text-brand-ink mt-2 text-3xl font-semibold tracking-tight">
        Admin sign in
      </h1>
      <p className="text-brand-slate mt-3 text-sm leading-relaxed">
        Leads, journal entries, and site copy. Use the Supabase user whose
        email is listed in ADMIN_EMAILS.
      </p>

      {configured ? (
        <>
          <LoginForm forbidden={blocked} />
          {blocked && user ? (
            <form action={signOut} className="mt-4">
              <button type="submit" className="text-brand-action text-sm font-semibold">
                Sign out of {user.email}
              </button>
            </form>
          ) : null}
        </>
      ) : (
        <div className="border-brand-mist mt-8 rounded-2xl border bg-white p-5 text-sm leading-relaxed">
          <p className="text-brand-ink font-semibold">Supabase is not connected yet.</p>
          <p className="text-brand-slate mt-2">
            Add the environment variables from the project notes, run{" "}
            <span className="text-brand-ink">supabase/schema.sql</span> in the
            Supabase SQL editor, and create an Auth user.
          </p>
        </div>
      )}

      <Link href="/" className="text-brand-action mt-8 text-sm font-semibold">
        Back to the site
      </Link>
    </div>
  );
}
