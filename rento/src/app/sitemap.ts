import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getAllListings } from "@/lib/listings-merge";

// Dynamic sitemap. Includes every static page + every live listing in both
// locales. Refreshes on each request; cached by Next at the page level.

const STATIC_PATHS = [
  "",
  "/listings",
  "/how-it-works",
  "/about",
  "/contact",
  "/market-report",
  "/guarantee",
  "/for-owners",
  "/for-brokers",
  "/broker/agreement",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.RENTO_SITE_URL ?? "http://localhost:3000";
  const out: MetadataRoute.Sitemap = [];

  for (const lang of locales) {
    for (const p of STATIC_PATHS) {
      out.push({
        url: `${base}/${lang}${p}`,
        lastModified: new Date(),
        changeFrequency: p === "" || p === "/listings" ? "daily" : "weekly",
        priority: p === "" ? 1 : 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${base}/${l}${p}`]),
          ),
        },
      });
    }
  }

  // Live listings — both locales each.
  try {
    const listings = await getAllListings();
    for (const l of listings) {
      for (const lang of locales) {
        out.push({
          url: `${base}/${lang}/listings/${l.slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.9,
          alternates: {
            languages: Object.fromEntries(
              locales.map((loc) => [loc, `${base}/${loc}/listings/${l.slug}`]),
            ),
          },
        });
      }
    }
  } catch {
    // Don't fail the sitemap if the listings store is briefly unavailable.
  }

  return out;
}
