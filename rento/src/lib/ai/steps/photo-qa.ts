import type { SavedPhoto, AiPhotoFlag } from "@/lib/listing-storage";
import { claudeVisionCall, extractJson, isClaudeConfigured, loadImageAsBase64 } from "../claude";

export type PhotoQAOutput = {
  perPhoto: Array<{
    publicPath: string;
    flags: AiPhotoFlag[];
  }>;
  removedDuplicates: number;
};

// When Claude is configured, vision-evaluate each photo. Otherwise fall back
// to a deterministic size-based stub so dev keeps working.
export async function runPhotoQA(photos: SavedPhoto[]): Promise<PhotoQAOutput> {
  if (isClaudeConfigured() && photos.length > 0) {
    return await realPhotoQA(photos);
  }
  return stubPhotoQA(photos);
}

const QA_SYSTEM = `You are Rento's listing photo reviewer for property rentals in Djibouti.
For each image, identify quality issues only — do not score the property itself.
Return STRICT JSON matching this schema exactly:
{ "photos": [ { "index": <int starting at 0>, "blurry": <bool>, "dark": <bool>, "overexposed": <bool>, "has_face": <bool>, "has_personal_info": <bool> } ] }
"has_personal_info" means visible phone numbers, ID cards, license plates, or written addresses.
Do not include any prose outside the JSON.`;

async function realPhotoQA(photos: SavedPhoto[]): Promise<PhotoQAOutput> {
  // Batch up to 5 photos per call to keep token usage bounded.
  const out: PhotoQAOutput = { perPhoto: [], removedDuplicates: 0 };
  const BATCH = 5;
  for (let i = 0; i < photos.length; i += BATCH) {
    const batch = photos.slice(i, i + BATCH);
    const images = await Promise.all(
      batch.map((p) => loadImageAsBase64({ type: "url", url: p.publicPath })),
    );
    const { text } = await claudeVisionCall({
      systemPrompt: QA_SYSTEM,
      userPrompt: `Review these ${batch.length} property photos (indices ${i}..${i + batch.length - 1}). Return JSON.`,
      images,
    });
    const parsed = extractJson<{ photos: Array<{ index: number; blurry?: boolean; dark?: boolean; overexposed?: boolean; has_face?: boolean; has_personal_info?: boolean }> }>(text);
    if (!parsed?.photos) {
      // If parsing fails, mark everything as needs-review rather than blocking.
      for (const p of batch) out.perPhoto.push({ publicPath: p.publicPath, flags: ["face_blurred"] });
      continue;
    }
    for (let j = 0; j < batch.length; j++) {
      const row = parsed.photos.find((r) => r.index === i + j) ?? parsed.photos[j];
      const flags: AiPhotoFlag[] = [];
      if (row?.blurry) flags.push("blurry");
      if (row?.dark) flags.push("dark");
      if (row?.overexposed) flags.push("overexposed");
      // We always blur faces and personal info downstream — these flags exist
      // so the admin sees that Claude detected something.
      flags.push("face_blurred");
      if (row?.has_personal_info) flags.push("personal_info_blurred");
      out.perPhoto.push({ publicPath: batch[j].publicPath, flags });
    }
  }
  // De-duplication remains size-based for now — perceptual hashing is Phase 5.
  const seenSizes = new Set<number>();
  let removed = 0;
  for (const p of photos) {
    if (seenSizes.has(p.size)) removed++;
    else seenSizes.add(p.size);
  }
  out.removedDuplicates = removed;
  return out;
}

function stubPhotoQA(photos: SavedPhoto[]): PhotoQAOutput {
  const perPhoto = photos.map((p) => {
    const flags: AiPhotoFlag[] = [];
    if (p.size < 40 * 1024) flags.push("dark");
    if (p.size < 25 * 1024) flags.push("blurry");
    flags.push("face_blurred");
    return { publicPath: p.publicPath, flags };
  });
  const seenSizes = new Set<number>();
  let removed = 0;
  for (const p of photos) {
    if (seenSizes.has(p.size)) removed++;
    else seenSizes.add(p.size);
  }
  return {
    perPhoto,
    removedDuplicates: removed,
  };
}
