// Rough Djibouti rent benchmarks by area + bedrooms, used by the price-check step.
// Replaced by aggregated `deals` data once real volume exists.

export const AREA_AVG_BY_BR_DJF: Record<string, Record<string, number>> = {
  "centre-ville": { "0": 85000, "1": 100000, "2": 150000, "3": 200000, "4": 260000 },
  "heron": { "0": 95000, "1": 130000, "2": 220000, "3": 300000, "4": 360000 },
  "plateau-du-serpent": { "0": 90000, "1": 130000, "2": 200000, "3": 270000, "4": 350000 },
  "haramous": { "0": 100000, "1": 150000, "2": 250000, "3": 360000, "4": 480000 },
  "gabode": { "0": 55000, "1": 75000, "2": 110000, "3": 150000, "4": 190000 },
  "cite-ola": { "0": 60000, "1": 80000, "2": 120000, "3": 170000, "4": 210000 },
  "quartier-du-port": { "0": 70000, "1": 90000, "2": 130000, "3": 180000, "4": 230000 },
  "arhiba": { "0": 50000, "1": 70000, "2": 100000, "3": 140000, "4": 180000 },
  "quartier-1": { "0": 65000, "1": 85000, "2": 130000, "3": 180000, "4": 230000 },
  "quartier-7": { "0": 70000, "1": 95000, "2": 140000, "3": 195000, "4": 250000 },
  "ambouli": { "0": 60000, "1": 80000, "2": 130000, "3": 175000, "4": 230000 },
  "balbala": { "0": 45000, "1": 60000, "2": 90000, "3": 130000, "4": 165000 },
  "other": { "0": 70000, "1": 90000, "2": 130000, "3": 180000, "4": 230000 },
};

export const AREA_CENTROIDS: Record<string, { lat: number; lng: number; en: string; fr: string }> = {
  "centre-ville": { lat: 11.595, lng: 43.148, en: "Centre Ville", fr: "Centre Ville" },
  "heron": { lat: 11.5969, lng: 43.1487, en: "Héron", fr: "Héron" },
  "plateau-du-serpent": { lat: 11.5921, lng: 43.1402, en: "Plateau du Serpent", fr: "Plateau du Serpent" },
  "haramous": { lat: 11.5862, lng: 43.1591, en: "Haramous", fr: "Haramous" },
  "gabode": { lat: 11.5783, lng: 43.1418, en: "Gabode", fr: "Gabode" },
  "cite-ola": { lat: 11.5731, lng: 43.1372, en: "Cité Ola", fr: "Cité Ola" },
  "quartier-du-port": { lat: 11.6003, lng: 43.1419, en: "Quartier du Port", fr: "Quartier du Port" },
  "arhiba": { lat: 11.6021, lng: 43.1296, en: "Arhiba", fr: "Arhiba" },
  "quartier-1": { lat: 11.5938, lng: 43.1467, en: "Quartier 1", fr: "Quartier 1" },
  "quartier-7": { lat: 11.5854, lng: 43.1442, en: "Quartier 7", fr: "Quartier 7" },
  "ambouli": { lat: 11.5476, lng: 43.1517, en: "Ambouli", fr: "Ambouli" },
  "balbala": { lat: 11.5234, lng: 43.0921, en: "Balbala", fr: "Balbala" },
  "other": { lat: 11.585, lng: 43.145, en: "Djibouti City", fr: "Djibouti-Ville" },
};

export const LANDMARKS = [
  { id: "city_center", en: "city center", fr: "centre-ville", lat: 11.595, lng: 43.148 },
  { id: "port", en: "Port of Djibouti", fr: "Port de Djibouti", lat: 11.6, lng: 43.142 },
  { id: "airport", en: "Ambouli airport", fr: "aéroport d'Ambouli", lat: 11.5475, lng: 43.1595 },
];

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
