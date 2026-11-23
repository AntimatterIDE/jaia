"use client";

import { Hero24 } from "@/components/react-bits/hero-24";
import { useSiteCopy } from "@/components/marketing/site-copy-provider";
import { primaryCta } from "@/content/site";
import { timelineSection } from "@/content/timeline";

/**
 * About page first screen — Hero24 with React Bits NeuroNoise only.
 * No photography or video.
 */
export function AboutHero() {
  const copy = useSiteCopy();
  return (
    <Hero24
      eyebrow={copy.aboutPage.eyebrow}
      heading={copy.aboutPage.heading}
      headingId="about-heading"
      body={copy.aboutPage.heroBody}
      primaryCta={primaryCta}
      secondaryCta={{
        label: timelineSection.eyebrow,
        href: "#timeline",
      }}
      facts={timelineSection.facts}
      parallax
    />
  );
}
