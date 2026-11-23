"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SalesAgent } from "@/components/marketing/sales-agent";
import { ScrollToTop } from "@/components/marketing/scroll-to-top";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { SmoothScroll } from "@/components/marketing/smooth-scroll";

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return <div className="bg-canvas-soft min-h-svh">{children}</div>;
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      <SmoothScroll />
      <ScrollToTop />
      <SalesAgent />
    </>
  );
}
