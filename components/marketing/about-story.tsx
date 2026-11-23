"use client";

import { Bento16 } from "@/components/blocks/bento-16";
import { Hero1 } from "@/components/blocks/hero-1";
import { FloatPanel } from "@/components/marketing/float-panel";
import { useSiteCopy } from "@/components/marketing/site-copy-provider";
import { aboutStory, partnershipMap } from "@/content/site";

export function AboutStory() {
  const copy = useSiteCopy();
  return (
    <Hero1
      tone="section"
      eyebrow={copy.aboutStory.eyebrow}
      heading={copy.aboutStory.heading}
      headingId="about-story-heading"
      body={copy.aboutStory.body}
      primary={aboutStory.cta}
      media={
        <FloatPanel>
        <Bento16
          title={partnershipMap.title}
          body={partnershipMap.defaultBody}
          layers={partnershipMap.areas.map((area) => ({
            label: area.label,
            detail: area.description,
            icon: area.icon,
          }))}
        />
        </FloatPanel>
      }
    />
  );
}
