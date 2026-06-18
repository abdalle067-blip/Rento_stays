import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.RENTO_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        // Don't index gated areas, internal endpoints, or uploaded ID files.
        disallow: ["/api/", "/admin/", "/broker/dashboard", "/broker/submit", "/uploads/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
