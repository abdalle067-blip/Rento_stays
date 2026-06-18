import type { AiPhoto, AiPhotoFlag } from "@/lib/listing-storage";
import { claudeVisionCall, extractJson, isClaudeConfigured, loadImageAsBase64 } from "../claude";

const PRIORITY: AiPhoto["roomCategory"][] = [
  "exterior",
  "living_room",
  "kitchen",
  "bedroom",
  "bathroom",
  "balcony",
  "entrance",
];

const LABELS: Record<AiPhoto["roomCategory"], { en: string; fr: string }> = {
  exterior: { en: "Exterior", fr: "Extérieur" },
  living_room: { en: "Living room", fr: "Séjour" },
  kitchen: { en: "Kitchen", fr: "Cuisine" },
  bedroom: { en: "Bedroom", fr: "Chambre" },
  bathroom: { en: "Bathroom", fr: "Salle de bain" },
  balcony: { en: "Balcony", fr: "Balcon" },
  entrance: { en: "Entrance", fr: "Entrée" },
  other: { en: "Other", fr: "Autre" },
};

const DETECT_SYSTEM = `You categorize property listing photos into one of: exterior, living_room, kitchen, bedroom, bathroom, balcony, entrance, other.
Return STRICT JSON: { "photos": [ { "index": <int>, "category": <string> } ] }
No prose. No fences.`;

// Real Claude vision categorization with batched calls when configured;
// otherwise falls back to the deterministic stub that cycles through a sensible
// room sequence.
export async function runRoomDetect(
  photos: Array<{ publicPath: string; flags: AiPhotoFlag[] }>,
  bedrooms: number,
): Promise<AiPhoto[]> {
  if (isClaudeConfigured() && photos.length > 0) {
    return await realRoomDetect(photos);
  }
  return stubRoomDetect(photos, bedrooms);
}

async function realRoomDetect(
  photos: Array<{ publicPath: string; flags: AiPhotoFlag[] }>,
): Promise<AiPhoto[]> {
  const BATCH = 5;
  const results: Array<{ publicPath: string; flags: AiPhotoFlag[]; category: AiPhoto["roomCategory"] }> = [];
  for (let i = 0; i < photos.length; i += BATCH) {
    const batch = photos.slice(i, i + BATCH);
    const images = await Promise.all(
      batch.map((p) => loadImageAsBase64({ type: "url", url: p.publicPath })),
    );
    const { text } = await claudeVisionCall({
      systemPrompt: DETECT_SYSTEM,
      userPrompt: `Categorize these ${batch.length} photos (indices ${i}..${i + batch.length - 1}).`,
      images,
    });
    const parsed = extractJson<{ photos: Array<{ index: number; category: string }> }>(text);
    for (let j = 0; j < batch.length; j++) {
      const row = parsed?.photos.find((r) => r.index === i + j) ?? parsed?.photos[j];
      const category = (row?.category as AiPhoto["roomCategory"]) ?? "other";
      results.push({
        publicPath: batch[j].publicPath,
        flags: batch[j].flags,
        category: isValidCategory(category) ? category : "other",
      });
    }
  }
  return results.map((p, i) => ({
    publicPath: p.publicPath,
    roomCategory: p.category,
    order: PRIORITY.indexOf(p.category) >= 0 ? PRIORITY.indexOf(p.category) * 10 + i : 100 + i,
    flags: p.flags,
    label: LABELS[p.category],
  }));
}

function isValidCategory(c: string): c is AiPhoto["roomCategory"] {
  return ["exterior", "living_room", "kitchen", "bedroom", "bathroom", "balcony", "entrance", "other"].includes(c);
}

function stubRoomDetect(
  photos: Array<{ publicPath: string; flags: AiPhotoFlag[] }>,
  bedrooms: number,
): AiPhoto[] {
  const plan: AiPhoto["roomCategory"][] = [];
  plan.push("exterior", "living_room", "kitchen");
  for (let i = 0; i < Math.max(1, bedrooms); i++) plan.push("bedroom");
  plan.push("bathroom");
  while (plan.length < photos.length) plan.push("balcony");

  return photos.map((p, i) => {
    const category = plan[i] ?? "other";
    const order = PRIORITY.indexOf(category) >= 0 ? PRIORITY.indexOf(category) * 10 + i : 100 + i;
    return {
      publicPath: p.publicPath,
      roomCategory: category,
      order,
      flags: p.flags,
      label: LABELS[category],
    };
  });
}

export function sortPhotos(photos: AiPhoto[]): AiPhoto[] {
  return [...photos].sort((a, b) => a.order - b.order);
}
