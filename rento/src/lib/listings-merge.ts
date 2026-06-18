import "server-only";
import { listLiveSubmissions, type PropertySubmission } from "@/lib/listing-storage";
import { SEED_LISTINGS, type Listing } from "@/lib/seed-listings";
import { AREA_CENTROIDS } from "@/lib/ai/market-data";

// Convert an approved property submission into the public Listing shape.
function submissionToListing(s: PropertySubmission): Listing | null {
  const ai = s.ai;
  if (!ai) return null;
  const centroid = AREA_CENTROIDS[s.area] ?? AREA_CENTROIDS["other"];
  const cover = ai.photos[0]?.publicPath ?? "/window.svg";
  const titleEn = (ai as { title?: { en: string; fr: string } }).title?.en
    ?? `${capitalize(s.propertyType)} in ${centroid.en}`;
  const titleFr = (ai as { title?: { en: string; fr: string } }).title?.fr
    ?? `${capitalize(s.propertyType)} à ${centroid.fr}`;

  // Map the AI 0-2 per-criterion score onto the seed Listing 0-10 breakdown.
  const sb = ai.scoreBreakdown;
  return {
    slug: s.slug,
    service: "homes",
    area: s.area,
    areaLabel: { en: centroid.en, fr: centroid.fr },
    title: { en: titleEn, fr: titleFr },
    description: ai.description,
    bedrooms: s.bedrooms,
    bathrooms: s.bathrooms,
    furnished: false,
    priceMonthly: s.priceMonthly,
    availableFrom: new Date().toISOString().slice(0, 10),
    lat: ai.locationCheck.lat,
    lng: ai.locationCheck.lng,
    rentoScore: ai.draftScore,
    scoreBreakdown: {
      condition: Math.round(sb.condition * 5),
      light: Math.round(sb.photos * 5),
      value: Math.round(sb.price * 5),
      location: Math.round(sb.location * 5),
      accuracy: Math.round(sb.completeness * 5),
    },
    cover,
    photos: ai.photos.map((p) => ({
      src: p.publicPath,
      alt: p.label,
    })),
  };
}

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export async function getAllListings(): Promise<Listing[]> {
  const live = await listLiveSubmissions();
  const fromSubmissions = live.map(submissionToListing).filter((x): x is Listing => x !== null);
  return [...fromSubmissions, ...SEED_LISTINGS];
}

export async function getListingBySlug(slug: string): Promise<Listing | null> {
  const all = await getAllListings();
  return all.find((l) => l.slug === slug) ?? null;
}
