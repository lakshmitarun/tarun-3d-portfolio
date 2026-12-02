import type { MetadataRoute } from "next";
import { siteUrl, projects } from "@/lib/data";
export default function sitemap(): MetadataRoute.Sitemap {
  return siteUrl
    ? [
        { url: siteUrl, priority: 1 },
        ...projects
          .filter((p) => p.published)
          .map((p) => ({
            url: `${siteUrl}/projects/${p.slug}`,
            priority: 0.8,
          })),
      ]
    : [];
}
