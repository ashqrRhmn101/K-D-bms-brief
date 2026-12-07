import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/projects", "/updates"],
        disallow: ["/admin", "/admin/", "/api/", "/planning", "/planning/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
