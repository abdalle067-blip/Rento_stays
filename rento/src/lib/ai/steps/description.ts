import type { PropertyType } from "@/lib/listing-storage";
import { AREA_CENTROIDS } from "../market-data";
import { claudeTextCall, extractJson, isClaudeConfigured } from "../claude";

const TYPE_LABEL: Record<PropertyType, { en: string; fr: string }> = {
  apartment: { en: "apartment", fr: "appartement" },
  villa: { en: "villa", fr: "villa" },
  studio: { en: "studio", fr: "studio" },
  room: { en: "room", fr: "chambre" },
};

const BR_LABEL: Record<string, { en: string; fr: string }> = {
  studio: { en: "studio-style", fr: "format studio" },
  "1": { en: "one-bedroom", fr: "une chambre" },
  "2": { en: "two-bedroom", fr: "deux chambres" },
  "3": { en: "three-bedroom", fr: "trois chambres" },
  "4+": { en: "four-bedroom", fr: "quatre chambres" },
};

export type DescriptionOutput = {
  description: { en: string; fr: string };
  seoMeta: { title: string; description: string };
  title: { en: string; fr: string };
};

type Input = {
  area: string;
  propertyType: PropertyType;
  bedroomsKey: string;
  priceMonthly: number;
  notes: string;
  nearestLandmark: { name: string; km: number } | null;
};

const DESC_SYSTEM = `You write property listing copy for Rento — Djibouti's first digital rental platform.
Tone: warm, honest, professional. Never exaggerate. Only describe what the facts support.
Always write both English and French versions. The French should not be a literal translation — write it natively for a Djiboutian francophone reader.
Return STRICT JSON: { "title_en": string, "title_fr": string, "description_en": string, "description_fr": string, "seo_title": string, "seo_description": string }
description_en and description_fr each 50-100 words. seo_description max 160 characters. No prose outside the JSON.`;

export async function runDescription(input: Input): Promise<DescriptionOutput> {
  if (isClaudeConfigured()) {
    const real = await realDescription(input);
    if (real) return real;
  }
  return stubDescription(input);
}

async function realDescription(input: Input): Promise<DescriptionOutput | null> {
  const centroid = AREA_CENTROIDS[input.area] ?? AREA_CENTROIDS["other"];
  const userPrompt = `Generate a property listing for Rento:
- Property type: ${input.propertyType}
- Bedrooms: ${input.bedroomsKey}
- Neighborhood: ${centroid.en} / ${centroid.fr}, Djibouti City
- Monthly rent: ${input.priceMonthly.toLocaleString()} DJF
- Nearest landmark: ${input.nearestLandmark ? `${input.nearestLandmark.km} km from ${input.nearestLandmark.name}` : "n/a"}
- Broker notes (optional, never invent beyond): "${input.notes || "(none)"}"

Return JSON per the system schema.`;

  const { text } = await claudeTextCall({
    systemPrompt: DESC_SYSTEM,
    userPrompt,
  });
  const parsed = extractJson<{
    title_en?: string;
    title_fr?: string;
    description_en?: string;
    description_fr?: string;
    seo_title?: string;
    seo_description?: string;
  }>(text);
  if (!parsed?.description_en || !parsed?.description_fr) return null;

  return {
    title: {
      en: parsed.title_en ?? `${capitalize(input.propertyType)} in ${centroid.en}`,
      fr: parsed.title_fr ?? `${capitalize(input.propertyType)} à ${centroid.fr}`,
    },
    description: {
      en: parsed.description_en,
      fr: parsed.description_fr,
    },
    seoMeta: {
      title: parsed.seo_title ?? `${capitalize(input.propertyType)} in ${centroid.en} — Rento`,
      description: parsed.seo_description ?? parsed.description_en.slice(0, 160),
    },
  };
}

function stubDescription(input: Input): DescriptionOutput {
  const area = AREA_CENTROIDS[input.area] ?? AREA_CENTROIDS["other"];
  const t = TYPE_LABEL[input.propertyType];
  const br = BR_LABEL[input.bedroomsKey] ?? BR_LABEL["2"];

  const notesEn = input.notes ? ` ${input.notes}` : "";
  const notesFr = input.notes ? ` ${input.notes}` : "";
  const landmarkEn = input.nearestLandmark
    ? ` About ${input.nearestLandmark.km} km from the ${input.nearestLandmark.name}.`
    : "";
  const landmarkFr = input.nearestLandmark
    ? ` À environ ${input.nearestLandmark.km} km du ${input.nearestLandmark.name}.`
    : "";

  const en = `A ${br.en} ${t.en} in ${area.en}, ready to visit. The property has been verified by Rento — photos, location and price all checked.${landmarkEn} Listed at ${input.priceMonthly.toLocaleString("en-US")} DJF per month.${notesEn}`;
  const fr = `${capitalize(t.fr)} de ${br.fr} à ${area.fr}, prêt à visiter. Le bien a été vérifié par Rento — photos, localisation et prix contrôlés.${landmarkFr} Loyer mensuel : ${input.priceMonthly.toLocaleString("fr-FR")} DJF.${notesFr}`;

  const title = {
    en: `${capitalize(br.en)} ${t.en} in ${area.en}`,
    fr: `${capitalize(t.fr)} ${br.fr} à ${area.fr}`,
  };

  return {
    description: { en, fr },
    title,
    seoMeta: {
      title: `${title.en} — Rento`,
      description: en.slice(0, 160),
    },
  };
}

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
