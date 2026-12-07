import type { MetadataRoute } from "next";
import { getPublicProjects } from "@/lib/public-data";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const entries: MetadataRoute.Sitemap = [{ url: `${base}/`, changeFrequency: "weekly", priority: 1 }];
  try {
    const settings = await getSettings();
    if (settings.publicProjects) {
      entries.push({ url: `${base}/projects`, changeFrequency: "weekly", priority: 0.8 });
      const list = await getPublicProjects();
      for (const project of list) {
        entries.push({ url: `${base}/projects/${encodeURIComponent(project.code)}`, changeFrequency: "monthly", priority: 0.7 });
      }
    }
    if (settings.publicUpdates) {
      entries.push({ url: `${base}/updates`, changeFrequency: "weekly", priority: 0.7 });
    }
  } catch {
    // Return minimal root sitemap if DB is not bootstrapped yet.
  }
  return entries;
}
