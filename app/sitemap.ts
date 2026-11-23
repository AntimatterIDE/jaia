import type { MetadataRoute } from "next";
import { publishedCaseStudies, caseStudyUrl } from "@/content/case-studies";
import { services, serviceUrl } from "@/content/services";
import { siteConfig } from "@/content/site";
import { getPublishedJournalPosts } from "@/lib/journal/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedJournalPosts();

  return [
    {
      url: siteConfig.url,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/about`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteConfig.url}/contact`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/partners`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/journal`,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...posts.map((post) => ({
      url: `${siteConfig.url}/journal/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    {
      url: `${siteConfig.url}/privacy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...publishedCaseStudies().map((study) => ({
      url: `${siteConfig.url}${caseStudyUrl(study.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...services.map((service) => ({
      url: `${siteConfig.url}${serviceUrl(service.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
