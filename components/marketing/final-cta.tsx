"use client";

import { Cta1 } from "@/components/blocks/cta-1";
import { useSiteCopy } from "@/components/marketing/site-copy-provider";
import { finalCta as defaultFinalCta } from "@/content/site";

interface FinalCtaProps {
  heading?: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function FinalCta({
  heading,
  body,
  ctaLabel = defaultFinalCta.cta.label,
  ctaHref = defaultFinalCta.cta.href,
}: FinalCtaProps = {}) {
  const copy = useSiteCopy();
  return (
    <Cta1
      heading={heading ?? copy.finalCta.heading}
      body={body ?? copy.finalCta.body}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
    />
  );
}
