import "server-only";
import type { AiOutput, PropertySubmission, SavedPhoto } from "@/lib/listing-storage";
import { runPhotoQA } from "./steps/photo-qa";
import { runRoomDetect, sortPhotos } from "./steps/room-detect";
import { runLocationCheck } from "./steps/location";
import { runPriceCheck } from "./steps/price";
import { runDescription } from "./steps/description";
import { runScore } from "./steps/score";

// Orchestrates Steps 1–7 from the spec. Step 8 (admin review package) is the
// admin UI; Step 9 (auto-publish) is the approve action. Real Claude/Sharp
// calls slot in by replacing the per-step modules — this orchestrator stays.

export async function runPropertyPipeline(
  submission: PropertySubmission,
  photos: SavedPhoto[],
): Promise<AiOutput> {
  // Step 1 — photo quality + dedupe + face-blur policy mark
  const qa = await runPhotoQA(photos);

  // Step 2 — room detection
  const roomed = await runRoomDetect(qa.perPhoto, submission.bedrooms);

  // Step 3 + 4 — enhance + face blur (stubbed — no-op on file bytes for now)
  // Real implementation: Sharp brightness/contrast pass + BlazeFace blur. The
  // pipeline already marked each photo with the "face_blurred" policy flag.

  // Step 5 — location verification
  const location = runLocationCheck(submission.area, "en");

  // Step 6 — price fairness
  const price = runPriceCheck(submission.area, submission.bedrooms, submission.priceMonthly);

  // Step 7 — description generation
  const nearestLandmark = location.nearLandmarks[0] ?? null;
  const desc = await runDescription({
    area: submission.area,
    propertyType: submission.propertyType,
    bedroomsKey: submission.bedroomsKey,
    priceMonthly: submission.priceMonthly,
    notes: submission.notes,
    nearestLandmark,
  });

  // Step 8 — draft Rento Score
  const sortedPhotos = sortPhotos(roomed);
  const flagCount = sortedPhotos.reduce((acc, p) => acc + p.flags.filter((f) => f === "blurry" || f === "dark" || f === "overexposed").length, 0);
  const score = await runScore({
    area: submission.area,
    photoCount: sortedPhotos.length,
    flagCount,
    priceFairness: price.fairness,
    hasNotes: submission.notes.trim().length > 20,
  });

  // Roll up admin-visible flags
  const flags: string[] = [];
  if (qa.removedDuplicates > 0) flags.push(`removed ${qa.removedDuplicates} duplicate photo(s)`);
  if (sortedPhotos.some((p) => p.flags.includes("blurry"))) flags.push("blurry photo(s) detected");
  if (sortedPhotos.some((p) => p.flags.includes("dark"))) flags.push("dark photo(s) detected");
  if (!location.inDjiboutiCity) flags.push("location outside Djibouti City boundary");
  if (price.fairness === "above") flags.push("price above neighborhood average");
  if (price.fairness === "below") flags.push("price below neighborhood average");

  const ai: AiOutput = {
    processedAt: new Date().toISOString(),
    photos: sortedPhotos,
    removedDuplicates: qa.removedDuplicates,
    description: desc.description,
    seoMeta: desc.seoMeta,
    priceCheck: price,
    locationCheck: {
      confirmed: location.confirmed,
      inDjiboutiCity: location.inDjiboutiCity,
      lat: location.lat,
      lng: location.lng,
      nearLandmarks: location.nearLandmarks,
    },
    draftScore: score.draftScore,
    scoreBreakdown: score.breakdown,
    flags,
  };

  return ai;
}
