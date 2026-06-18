import { AREA_CENTROIDS, LANDMARKS, haversineKm } from "../market-data";

// STUB — Google Geocoding API integration replaces this in Phase 5.
// For now: trust the broker-picked neighborhood and use that centroid as the GPS pin.

export type LocationOutput = {
  confirmed: boolean;
  inDjiboutiCity: boolean;
  lat: number;
  lng: number;
  nearLandmarks: Array<{ name: string; km: number }>;
};

export function runLocationCheck(area: string, lang: "en" | "fr"): LocationOutput {
  const centroid = AREA_CENTROIDS[area] ?? AREA_CENTROIDS["other"];
  const lat = centroid.lat;
  const lng = centroid.lng;

  // Djibouti City bounding box check
  const inCity = lat > 11.45 && lat < 11.7 && lng > 43.0 && lng < 43.25;

  const nearLandmarks = LANDMARKS.map((l) => ({
    name: lang === "fr" ? l.fr : l.en,
    km: Number(haversineKm({ lat, lng }, { lat: l.lat, lng: l.lng }).toFixed(1)),
  })).sort((a, b) => a.km - b.km);

  return {
    confirmed: true,
    inDjiboutiCity: inCity,
    lat,
    lng,
    nearLandmarks,
  };
}
