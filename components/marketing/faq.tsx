"use client";

import { Faq2 } from "@/components/blocks/faq-2";
import { useSiteCopy } from "@/components/marketing/site-copy-provider";
import { primaryCta, type FaqItem } from "@/content/site";

interface FaqProps {
  id?: string;
  heading?: string;
  items?: readonly FaqItem[];
}

export function Faq({ id = "faq-heading", heading, items }: FaqProps = {}) {
  const copy = useSiteCopy();
  return (
    <Faq2
      id={id}
      heading={heading ?? copy.faq.heading}
      items={items ?? copy.faq.items}
      primary={primaryCta}
      secondary={{ label: "Explore our capabilities", href: "/#capabilities" }}
    />
  );
}
