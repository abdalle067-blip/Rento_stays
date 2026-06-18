import { AREA_AVG_BY_BR_DJF } from "../market-data";
import type { PriceFairness } from "@/lib/listing-storage";

export type PriceOutput = {
  fairness: PriceFairness;
  averageInArea: number;
  recommendedMin: number;
  recommendedMax: number;
};

export function runPriceCheck(area: string, bedrooms: number, priceMonthly: number): PriceOutput {
  const table = AREA_AVG_BY_BR_DJF[area] ?? AREA_AVG_BY_BR_DJF["other"];
  const key = String(Math.min(Math.max(bedrooms, 0), 4));
  const avg = table[key] ?? table["2"];
  const recommendedMin = Math.round(avg * 0.8);
  const recommendedMax = Math.round(avg * 1.2);
  let fairness: PriceFairness = "fair";
  if (priceMonthly < recommendedMin) fairness = "below";
  else if (priceMonthly > recommendedMax) fairness = "above";
  return { fairness, averageInArea: avg, recommendedMin, recommendedMax };
}
