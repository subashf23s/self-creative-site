import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

// Lists public pages only. Use real lastModified dates from your data; do not stamp new Date() on
// every entry, because crawlers learn to ignore a lastmod that always changes.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();
  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    ...posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
