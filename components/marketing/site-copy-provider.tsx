"use client";

import { createContext, useContext, type ReactNode } from "react";

import { defaultSiteCopy, type SiteCopy } from "@/lib/site-copy-schema";

const SiteCopyContext = createContext<SiteCopy | null>(null);

export function SiteCopyProvider({
  value,
  children,
}: {
  value: SiteCopy;
  children: ReactNode;
}) {
  return <SiteCopyContext.Provider value={value}>{children}</SiteCopyContext.Provider>;
}

export function useSiteCopy(): SiteCopy {
  return useContext(SiteCopyContext) ?? defaultSiteCopy();
}
