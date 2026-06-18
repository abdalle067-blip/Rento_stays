import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { ListingCard } from "@/components/ListingCard";
import { DJIBOUTI_AREAS, type Listing, type ServiceType } from "@/lib/seed-listings";
import { getAllListings } from "@/lib/listings-merge";
import { tpl } from "@/lib/utils";

type SearchParams = {
  service?: string;
  area?: string;
  maxPrice?: string;
  rooms?: string;
  furnished?: string;
  availableNow?: string;
  sort?: string;
  view?: string;
};

function filterListings(listings: Listing[], sp: SearchParams): Listing[] {
  let out = listings.slice();
  const service = sp.service as ServiceType | undefined;
  if (service === "homes" || service === "stays") {
    out = out.filter((l) => l.service === service);
  }
  if (sp.area) out = out.filter((l) => l.area === sp.area);
  if (sp.maxPrice) {
    const max = Number(sp.maxPrice);
    if (!Number.isNaN(max)) out = out.filter((l) => l.priceMonthly <= max);
  }
  if (sp.rooms) {
    const min = Number(sp.rooms);
    if (!Number.isNaN(min)) out = out.filter((l) => l.bedrooms >= min);
  }
  if (sp.furnished === "yes") out = out.filter((l) => l.furnished);
  if (sp.furnished === "no") out = out.filter((l) => !l.furnished);
  switch (sp.sort) {
    case "price-asc":
      out.sort((a, b) => a.priceMonthly - b.priceMonthly);
      break;
    case "price-desc":
      out.sort((a, b) => b.priceMonthly - a.priceMonthly);
      break;
    case "score":
      out.sort((a, b) => b.rentoScore - a.rentoScore);
      break;
    default:
      break;
  }
  return out;
}

function buildBbox(listings: Listing[]) {
  if (listings.length === 0) {
    return { south: 11.55, west: 43.13, north: 11.61, east: 43.17, lat: 11.58, lng: 43.15 };
  }
  const lats = listings.map((l) => l.lat);
  const lngs = listings.map((l) => l.lng);
  const south = Math.min(...lats) - 0.01;
  const north = Math.max(...lats) + 0.01;
  const west = Math.min(...lngs) - 0.01;
  const east = Math.max(...lngs) + 0.01;
  return { south, west, north, east, lat: (south + north) / 2, lng: (west + east) / 2 };
}

export default async function ListingsPage({
  params,
  searchParams,
}: PageProps<"/[lang]/listings">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const sp = (await searchParams) as SearchParams;
  const t = dict.listings;
  const mapView = sp.view === "map";

  const all = await getAllListings();
  const results = filterListings(all, sp);
  const bbox = buildBbox(results);
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox.west}%2C${bbox.south}%2C${bbox.east}%2C${bbox.north}&layer=mapnik`;
  const addedTodayLabel = locale === "fr" ? "Ajouté aujourd'hui" : "Added Today";

  const buildHref = (overrides: Partial<SearchParams>) => {
    const merged: Record<string, string> = {};
    for (const [k, v] of Object.entries(sp)) {
      if (v != null && v !== "") merged[k] = String(v);
    }
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined) delete merged[k];
      else merged[k] = String(v);
    }
    const qs = new URLSearchParams(merged).toString();
    return `/${locale}/listings${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Title + filter bar */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
              {t.title}
            </h1>
            <p className="mt-1 text-sm text-ink-500">{t.subtitle}</p>
          </div>
          <div className="text-sm font-medium text-ink-500">
            {tpl(t.results.count, { count: results.length })}
          </div>
        </div>

        <form
          method="get"
          className="mt-6 grid gap-3 rounded-card border border-ink-100 bg-white p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-6"
        >
          <Field label={t.filters.service}>
            <select
              name="service"
              defaultValue={sp.service ?? ""}
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t.filters.any}</option>
              <option value="homes">{dict.home.search.serviceHomes}</option>
              <option value="stays" disabled>{dict.home.search.serviceStays}</option>
            </select>
          </Field>
          <Field label={t.filters.area}>
            <select
              name="area"
              defaultValue={sp.area ?? ""}
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t.filters.anyArea}</option>
              {DJIBOUTI_AREAS.map((a) => (
                <option key={a.value} value={a.value}>
                  {locale === "fr" ? a.fr : a.en}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.filters.budget}>
            <input
              name="maxPrice"
              type="number"
              inputMode="numeric"
              defaultValue={sp.maxPrice ?? ""}
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            />
          </Field>
          <Field label={t.filters.rooms}>
            <select
              name="rooms"
              defaultValue={sp.rooms ?? ""}
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t.filters.any}</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
            </select>
          </Field>
          <Field label={t.filters.furnished}>
            <select
              name="furnished"
              defaultValue={sp.furnished ?? ""}
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t.filters.any}</option>
              <option value="yes">{t.filters.yes}</option>
              <option value="no">{t.filters.no}</option>
            </select>
          </Field>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="flex-1 rounded-pill bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              {t.filters.apply}
            </button>
            <Link
              href={`/${locale}/listings`}
              className="rounded-pill border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-brand-500 hover:text-brand-700"
            >
              {t.filters.reset}
            </Link>
          </div>
        </form>

        {/* View toggle + sort */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-pill bg-white p-1 text-sm font-medium shadow-soft">
            <Link
              href={buildHref({ view: undefined })}
              className={`rounded-pill px-4 py-1.5 transition ${!mapView ? "bg-brand-600 text-white" : "text-ink-600 hover:text-brand-700"}`}
            >
              {locale === "fr" ? "Liste" : "List view"}
            </Link>
            <Link
              href={buildHref({ view: "map" })}
              className={`rounded-pill px-4 py-1.5 transition ${mapView ? "bg-brand-600 text-white" : "text-ink-600 hover:text-brand-700"}`}
            >
              {locale === "fr" ? "Carte" : "Map view"}
            </Link>
          </div>
          <form method="get" className="flex items-center gap-2 text-sm">
            {Object.entries(sp).map(([k, v]) =>
              k === "sort" || !v ? null : <input key={k} type="hidden" name={k} value={v} />,
            )}
            <span className="font-medium text-ink-500">{t.results.sortLabel}:</span>
            <select
              name="sort"
              defaultValue={sp.sort ?? ""}
              className="rounded-soft border border-ink-200 bg-white px-3 py-1.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t.results.sortRecent}</option>
              <option value="price-asc">{t.results.sortPriceAsc}</option>
              <option value="price-desc">{t.results.sortPriceDesc}</option>
              <option value="score">{t.results.sortScore}</option>
            </select>
            <button
              type="submit"
              className="rounded-soft border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-brand-500 hover:text-brand-700"
            >
              {t.filters.apply}
            </button>
          </form>
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <div className="mt-10 rounded-card border border-dashed border-ink-200 bg-white p-12 text-center text-ink-500">
            {t.results.empty}
          </div>
        ) : (
          <div className={`mt-6 grid gap-6 ${mapView ? "lg:grid-cols-[1fr_minmax(360px,420px)]" : ""}`}>
            <div className={`grid gap-6 ${mapView ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {results.map((l) => (
                <ListingCard key={l.slug} listing={l} lang={locale} dict={dict} badge={addedTodayLabel} />
              ))}
            </div>
            {mapView && (
              <aside className="overflow-hidden rounded-card border border-ink-100 bg-white shadow-soft lg:sticky lg:top-24 lg:self-start">
                <iframe
                  title="Map"
                  src={mapSrc}
                  className="h-[640px] w-full border-0"
                  loading="lazy"
                />
              </aside>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-ink-700">{label}</span>
      {children}
    </label>
  );
}
