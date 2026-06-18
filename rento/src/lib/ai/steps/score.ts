import type { AiOutput } from "@/lib/listing-storage";
import { claudeTextCall, extractJson, isClaudeConfigured } from "../claude";

const PREMIUM_AREAS = new Set(["heron", "haramous", "plateau-du-serpent", "centre-ville"]);
const MID_AREAS = new Set(["quartier-1", "quartier-7", "ambouli", "gabode", "cite-ola", "quartier-du-port"]);

type Input = {
  area: string;
  photoCount: number;
  flagCount: number;
  priceFairness: AiOutput["priceCheck"]["fairness"];
  hasNotes: boolean;
};

export type ScoreOutput = {
  draftScore: number;
  breakdown: AiOutput["scoreBreakdown"];
};

const SCORE_SYSTEM = `You assign a draft Rento Score to a property based on five criteria, each rated /2:
- photos: photo quality and quantity
- condition: visible condition from photos
- location: neighborhood quality (Heron, Plateau du Serpent, Haramous = premium; Quartier 1/7/Ambouli/Centre Ville = mid; others = budget)
- price: fairness vs neighborhood average
- completeness: how complete the submission is

Return STRICT JSON: { "photos": <0-2>, "condition": <0-2>, "location": <0-2>, "price": <0-2>, "completeness": <0-2>, "draft": <sum, 0-10> }
Use one decimal point of precision. No prose outside the JSON.`;

export async function runScore(input: Input): Promise<ScoreOutput> {
  if (isClaudeConfigured()) {
    const real = await realScore(input);
    if (real) return real;
  }
  return stubScore(input);
}

async function realScore(input: Input): Promise<ScoreOutput | null> {
  const userPrompt = `Score this property submission:
- Area slug: ${input.area}
- Photo count: ${input.photoCount}
- AI quality flags found: ${input.flagCount}
- Price fairness vs neighborhood avg: ${input.priceFairness}
- Has broker notes: ${input.hasNotes ? "yes" : "no"}

Return JSON per the system schema.`;

  const { text } = await claudeTextCall({
    systemPrompt: SCORE_SYSTEM,
    userPrompt,
  });
  const parsed = extractJson<{
    photos?: number;
    condition?: number;
    location?: number;
    price?: number;
    completeness?: number;
    draft?: number;
  }>(text);
  if (!parsed) return null;
  const breakdown = {
    photos: clamp(parsed.photos ?? 1.5),
    condition: clamp(parsed.condition ?? 1.5),
    location: clamp(parsed.location ?? 1.5),
    price: clamp(parsed.price ?? 1.5),
    completeness: clamp(parsed.completeness ?? 1.5),
  };
  const draft = round1(
    breakdown.photos + breakdown.condition + breakdown.location + breakdown.price + breakdown.completeness,
  );
  return { draftScore: draft, breakdown };
}

function stubScore(input: Input): ScoreOutput {
  const photos = input.photoCount >= 10 ? 2 : input.photoCount >= 6 ? 1.6 : input.photoCount >= 3 ? 1.2 : 0.5;
  const condition = Math.max(0.5, 2 - 0.25 * input.flagCount);
  const location = PREMIUM_AREAS.has(input.area) ? 2 : MID_AREAS.has(input.area) ? 1.5 : 1;
  const price =
    input.priceFairness === "fair" ? 2 : input.priceFairness === "below" ? 1.7 : input.priceFairness === "above" ? 1.0 : 1.5;
  const completeness = (input.hasNotes ? 2 : 1.6) - (input.photoCount < 3 ? 1 : 0);
  const breakdown = {
    photos: round1(photos),
    condition: round1(condition),
    location: round1(location),
    price: round1(price),
    completeness: round1(Math.max(0.5, completeness)),
  };
  const total =
    breakdown.photos + breakdown.condition + breakdown.location + breakdown.price + breakdown.completeness;
  return { draftScore: round1(total), breakdown };
}

function clamp(n: number): number {
  return Math.max(0, Math.min(2, round1(n)));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
