import type { Locale } from "@/i18n/config";

export type ServiceType = "homes" | "stays";

export type Listing = {
  slug: string;
  service: ServiceType;
  area: string;
  areaLabel: { en: string; fr: string };
  title: { en: string; fr: string };
  description: { en: string; fr: string };
  bedrooms: number;
  bathrooms: number;
  furnished: boolean;
  priceMonthly: number;
  availableFrom: string;
  lat: number;
  lng: number;
  rentoScore: number;
  scoreBreakdown: {
    condition: number;
    light: number;
    value: number;
    location: number;
    accuracy: number;
  };
  photos: Array<{ src: string; alt: { en: string; fr: string } }>;
  cover: string;
};

export const DJIBOUTI_AREAS = [
  { value: "centre-ville", en: "Centre Ville", fr: "Centre Ville" },
  { value: "heron", en: "Héron", fr: "Héron" },
  { value: "plateau-du-serpent", en: "Plateau du Serpent", fr: "Plateau du Serpent" },
  { value: "haramous", en: "Haramous", fr: "Haramous" },
  { value: "gabode", en: "Gabode", fr: "Gabode" },
  { value: "cite-ola", en: "Cité Ola", fr: "Cité Ola" },
  { value: "quartier-du-port", en: "Quartier du Port", fr: "Quartier du Port" },
  { value: "arhiba", en: "Arhiba", fr: "Arhiba" },
  { value: "quartier-1", en: "Quartier 1", fr: "Quartier 1" },
  { value: "quartier-7", en: "Quartier 7", fr: "Quartier 7" },
  { value: "ambouli", en: "Ambouli", fr: "Ambouli" },
  { value: "balbala", en: "Balbala", fr: "Balbala" },
  { value: "other", en: "Other", fr: "Autre" },
] as const;

// Subset shown in the broker submission form — matches the user-facing onboarding spec.
export const SUBMIT_NEIGHBORHOODS = [
  "centre-ville",
  "plateau-du-serpent",
  "gabode",
  "cite-ola",
  "balbala",
  "quartier-du-port",
  "arhiba",
  "other",
] as const;

const PLACEHOLDER = (seed: string, w = 1200, h = 800) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const SEED_LISTINGS: Listing[] = [
  {
    slug: "modern-2br-heron-seaview",
    service: "homes",
    area: "heron",
    areaLabel: { en: "Héron", fr: "Héron" },
    title: {
      en: "Modern 2-bedroom with sea view in Héron",
      fr: "Appartement moderne 2 chambres avec vue mer à Héron",
    },
    description: {
      en: "Bright, fully renovated apartment in a quiet residential street of Héron, two minutes from the corniche. Open-plan living and kitchen, two en-suite bedrooms, large balcony facing the Gulf of Tadjoura. Building has 24/7 security and reserved parking. Move-in ready.",
      fr: "Appartement lumineux entièrement rénové dans une rue calme de Héron, à deux minutes de la corniche. Séjour ouvert sur cuisine, deux chambres en suite, grand balcon face au golfe de Tadjoura. Sécurité 24h/24 et parking réservé. Prêt à habiter.",
    },
    bedrooms: 2,
    bathrooms: 2,
    furnished: true,
    priceMonthly: 220000,
    availableFrom: "2026-07-01",
    lat: 11.5969,
    lng: 43.1487,
    rentoScore: 9.1,
    scoreBreakdown: { condition: 9, light: 10, value: 8, location: 10, accuracy: 9 },
    cover: PLACEHOLDER("rento-heron-1"),
    photos: [
      { src: PLACEHOLDER("rento-heron-1"), alt: { en: "Living room with sea view", fr: "Salon avec vue mer" } },
      { src: PLACEHOLDER("rento-heron-2"), alt: { en: "Kitchen", fr: "Cuisine" } },
      { src: PLACEHOLDER("rento-heron-3"), alt: { en: "Main bedroom", fr: "Chambre principale" } },
      { src: PLACEHOLDER("rento-heron-4"), alt: { en: "Bathroom", fr: "Salle de bain" } },
      { src: PLACEHOLDER("rento-heron-5"), alt: { en: "Balcony", fr: "Balcon" } },
      { src: PLACEHOLDER("rento-heron-6"), alt: { en: "Building exterior", fr: "Extérieur de l'immeuble" } },
    ],
  },
  {
    slug: "villa-haramous-garden",
    service: "homes",
    area: "haramous",
    areaLabel: { en: "Haramous", fr: "Haramous" },
    title: {
      en: "Family villa with garden in Haramous",
      fr: "Villa familiale avec jardin à Haramous",
    },
    description: {
      en: "Four-bedroom villa in the embassy district. Walled garden with mature shade trees, covered terrace, separate staff quarters, and gated parking for two cars. Quiet street, walking distance to the French Lycée and the Kempinski.",
      fr: "Villa de quatre chambres dans le quartier des ambassades. Jardin clos avec arbres d'ombrage, terrasse couverte, dépendances pour le personnel et parking sécurisé pour deux voitures. Rue calme, à distance de marche du Lycée français et du Kempinski.",
    },
    bedrooms: 4,
    bathrooms: 3,
    furnished: false,
    priceMonthly: 480000,
    availableFrom: "2026-08-15",
    lat: 11.5862,
    lng: 43.1591,
    rentoScore: 8.6,
    scoreBreakdown: { condition: 8, light: 9, value: 8, location: 10, accuracy: 8 },
    cover: PLACEHOLDER("rento-haramous-1"),
    photos: [
      { src: PLACEHOLDER("rento-haramous-1"), alt: { en: "Villa front", fr: "Façade de la villa" } },
      { src: PLACEHOLDER("rento-haramous-2"), alt: { en: "Garden", fr: "Jardin" } },
      { src: PLACEHOLDER("rento-haramous-3"), alt: { en: "Living room", fr: "Salon" } },
      { src: PLACEHOLDER("rento-haramous-4"), alt: { en: "Kitchen", fr: "Cuisine" } },
      { src: PLACEHOLDER("rento-haramous-5"), alt: { en: "Master bedroom", fr: "Chambre principale" } },
      { src: PLACEHOLDER("rento-haramous-6"), alt: { en: "Terrace", fr: "Terrasse" } },
    ],
  },
  {
    slug: "studio-plateau-du-serpent",
    service: "homes",
    area: "plateau-du-serpent",
    areaLabel: { en: "Plateau du Serpent", fr: "Plateau du Serpent" },
    title: {
      en: "Furnished studio in Plateau du Serpent",
      fr: "Studio meublé au Plateau du Serpent",
    },
    description: {
      en: "Compact, well-appointed studio in a secure modern building. Equipped kitchenette, air-conditioning throughout, fibre internet included. Ideal for a single professional or a short-term contract.",
      fr: "Studio compact et bien aménagé dans un immeuble moderne sécurisé. Kitchenette équipée, climatisation, internet fibre inclus. Idéal pour un cadre seul ou un contrat de courte durée.",
    },
    bedrooms: 1,
    bathrooms: 1,
    furnished: true,
    priceMonthly: 95000,
    availableFrom: "2026-06-25",
    lat: 11.5921,
    lng: 43.1402,
    rentoScore: 8.2,
    scoreBreakdown: { condition: 8, light: 8, value: 9, location: 8, accuracy: 8 },
    cover: PLACEHOLDER("rento-plateau-1"),
    photos: [
      { src: PLACEHOLDER("rento-plateau-1"), alt: { en: "Studio interior", fr: "Intérieur du studio" } },
      { src: PLACEHOLDER("rento-plateau-2"), alt: { en: "Kitchenette", fr: "Kitchenette" } },
      { src: PLACEHOLDER("rento-plateau-3"), alt: { en: "Bathroom", fr: "Salle de bain" } },
      { src: PLACEHOLDER("rento-plateau-4"), alt: { en: "Window view", fr: "Vue depuis la fenêtre" } },
      { src: PLACEHOLDER("rento-plateau-5"), alt: { en: "Building entrance", fr: "Entrée de l'immeuble" } },
    ],
  },
  {
    slug: "3br-quartier-7-renovated",
    service: "homes",
    area: "quartier-7",
    areaLabel: { en: "Quartier 7", fr: "Quartier 7" },
    title: {
      en: "Renovated 3-bedroom in Quartier 7",
      fr: "Appartement 3 chambres rénové au Quartier 7",
    },
    description: {
      en: "Recently renovated three-bedroom apartment on the second floor. New kitchen and bathrooms, ceramic tile throughout, two air-conditioning units. Close to schools and the central market.",
      fr: "Appartement de trois chambres récemment rénové au deuxième étage. Cuisine et salles de bain neuves, carrelage partout, deux climatiseurs. Proche des écoles et du marché central.",
    },
    bedrooms: 3,
    bathrooms: 2,
    furnished: false,
    priceMonthly: 165000,
    availableFrom: "2026-07-15",
    lat: 11.5854,
    lng: 43.1442,
    rentoScore: 7.8,
    scoreBreakdown: { condition: 8, light: 7, value: 8, location: 8, accuracy: 8 },
    cover: PLACEHOLDER("rento-q7-1"),
    photos: [
      { src: PLACEHOLDER("rento-q7-1"), alt: { en: "Living area", fr: "Espace de vie" } },
      { src: PLACEHOLDER("rento-q7-2"), alt: { en: "Kitchen", fr: "Cuisine" } },
      { src: PLACEHOLDER("rento-q7-3"), alt: { en: "Bedroom", fr: "Chambre" } },
      { src: PLACEHOLDER("rento-q7-4"), alt: { en: "Bathroom", fr: "Salle de bain" } },
      { src: PLACEHOLDER("rento-q7-5"), alt: { en: "Building", fr: "Immeuble" } },
    ],
  },
  {
    slug: "4br-ambouli-near-airport",
    service: "homes",
    area: "ambouli",
    areaLabel: { en: "Ambouli", fr: "Ambouli" },
    title: {
      en: "Spacious 4-bedroom in Ambouli, close to airport",
      fr: "Spacieux 4 chambres à Ambouli, proche de l'aéroport",
    },
    description: {
      en: "Spacious ground-floor apartment with private entrance and small front yard. Four bedrooms, two bathrooms, large living-dining area. Easy access to Ambouli airport and the southern industrial zone.",
      fr: "Spacieux appartement en rez-de-chaussée avec entrée privée et petite cour avant. Quatre chambres, deux salles de bain, grand séjour-salle à manger. Accès facile à l'aéroport d'Ambouli et à la zone industrielle sud.",
    },
    bedrooms: 4,
    bathrooms: 2,
    furnished: false,
    priceMonthly: 195000,
    availableFrom: "2026-09-01",
    lat: 11.5476,
    lng: 43.1517,
    rentoScore: 7.4,
    scoreBreakdown: { condition: 7, light: 8, value: 8, location: 7, accuracy: 7 },
    cover: PLACEHOLDER("rento-ambouli-1"),
    photos: [
      { src: PLACEHOLDER("rento-ambouli-1"), alt: { en: "Front entrance", fr: "Entrée principale" } },
      { src: PLACEHOLDER("rento-ambouli-2"), alt: { en: "Living room", fr: "Salon" } },
      { src: PLACEHOLDER("rento-ambouli-3"), alt: { en: "Bedroom", fr: "Chambre" } },
      { src: PLACEHOLDER("rento-ambouli-4"), alt: { en: "Kitchen", fr: "Cuisine" } },
      { src: PLACEHOLDER("rento-ambouli-5"), alt: { en: "Yard", fr: "Cour" } },
    ],
  },
  {
    slug: "1br-quartier-1-central",
    service: "homes",
    area: "quartier-1",
    areaLabel: { en: "Quartier 1", fr: "Quartier 1" },
    title: {
      en: "Central 1-bedroom in Quartier 1",
      fr: "Appartement central 1 chambre au Quartier 1",
    },
    description: {
      en: "Bright one-bedroom in the heart of Djibouti City. Walking distance to Place Menelik and the port. Recently repainted, new fittings, ceiling fans plus a split AC unit in the bedroom.",
      fr: "Appartement lumineux d'une chambre au cœur de Djibouti-Ville. À distance de marche de la Place Ménélik et du port. Récemment repeint, équipements neufs, ventilateurs de plafond et split dans la chambre.",
    },
    bedrooms: 1,
    bathrooms: 1,
    furnished: false,
    priceMonthly: 85000,
    availableFrom: "2026-07-10",
    lat: 11.5938,
    lng: 43.1467,
    rentoScore: 7.6,
    scoreBreakdown: { condition: 7, light: 8, value: 9, location: 8, accuracy: 6 },
    cover: PLACEHOLDER("rento-q1-1"),
    photos: [
      { src: PLACEHOLDER("rento-q1-1"), alt: { en: "Living room", fr: "Salon" } },
      { src: PLACEHOLDER("rento-q1-2"), alt: { en: "Bedroom", fr: "Chambre" } },
      { src: PLACEHOLDER("rento-q1-3"), alt: { en: "Kitchen", fr: "Cuisine" } },
      { src: PLACEHOLDER("rento-q1-4"), alt: { en: "Bathroom", fr: "Salle de bain" } },
      { src: PLACEHOLDER("rento-q1-5"), alt: { en: "Street view", fr: "Vue sur la rue" } },
    ],
  },
];

export function getListing(slug: string): Listing | undefined {
  return SEED_LISTINGS.find((l) => l.slug === slug);
}

export function localizedArea(area: string, locale: Locale): string {
  const found = DJIBOUTI_AREAS.find((a) => a.value === area);
  if (!found) return area;
  return locale === "fr" ? found.fr : found.en;
}
