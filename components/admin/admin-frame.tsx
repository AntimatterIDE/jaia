"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { signOut } from "@/app/admin/auth-actions";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/journal", label: "Journal" },
  { href: "/admin/content", label: "Site content" },
] as const;

function isCurrent(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminFrame({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col px-5 py-6 sm:px-8 sm:py-8">
      <header className="border-brand-mist flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-brand-action font-display text-[0.75rem] font-semibold tracking-[0.16em] uppercase">
            JAIA Health
          </p>
          <h1 className="font-display text-brand-ink mt-1 text-2xl font-semibold tracking-tight">
            Admin
          </h1>
          <p className="text-brand-slate mt-1 text-sm">{email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-brand-action text-sm font-semibold">
            View site
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="border-brand-mist text-brand-ink hover:bg-white h-10 rounded-full border bg-white/70 px-4 text-sm font-semibold"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <nav aria-label="Admin" className="mt-5 flex gap-2 overflow-x-auto">
        {links.map((link) => {
          const current = isCurrent(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap",
                current
                  ? "bg-brand-ink text-white"
                  : "text-brand-slate hover:bg-white hover:text-brand-ink",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8">{children}</div>
    </div>
  );
}
