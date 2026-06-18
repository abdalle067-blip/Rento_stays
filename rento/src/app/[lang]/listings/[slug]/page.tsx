import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { RentoScoreBadge } from "@/components/RentoScoreBadge";
import { localizedArea, SEED_LISTINGS } from "@/lib/seed-listings";
import { getListingBySlug } from "@/lib/listings-merge";
import { formatDate, formatPriceDJF } from "@/lib/utils";

export async function generateStaticParams() {
  // Seed-only at build time; runtime-added approved submissions are resolved on demand.
  return SEED_LISTINGS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/listings/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const listing = await getListingBySlug(slug);
  if (!listing) return {};
  const title = listing.title[lang];
  const description = listing.description[lang].slice(0, 160);
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: listing.cover }],
      locale: lang === "fr" ? "fr_DJ" : "en_DJ",
      type: "article",
    },
  };
}

export default async function ListingDetailPage({
  params,
}: PageProps<"/[lang]/listings/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const t = dict.listing;
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${listing.lng - 0.005}%2C${listing.lat - 0.003}%2C${listing.lng + 0.005}%2C${listing.lat + 0.003}&layer=mapnik&marker=${listing.lat}%2C${listing.lng}`;

  return (
    <article className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href={`/${locale}/listings`} className="text-sm text-ink-500 hover:text-brand-700">
          ← {dict.listings.title}
        </Link>

        <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-700">
              <span aria-hidden className="grid h-1.5 w-1.5 place-items-center rounded-full bg-brand-500" />
              {localizedArea(listing.area, locale)}
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              {listing.title[locale]}
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-pill bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-soft">
            <span aria-hidden>🛡</span> {t.guaranteeBadge}
          </div>
        </header>

        {/* GALLERY */}
        <section aria-label={t.gallery} className="mt-6 grid gap-2 sm:grid-cols-4 sm:grid-rows-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-ink-100 sm:col-span-2 sm:row-span-2 sm:aspect-auto">
            <Image
              src={listing.photos[0]?.src ?? listing.cover}
              alt={listing.photos[0]?.alt[locale] ?? listing.title[locale]}
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover"
              priority
              unoptimized
            />
          </div>
          {listing.photos.slice(1, 5).map((p) => (
            <div key={p.src} className="relative hidden aspect-[4/3] overflow-hidden rounded-card bg-ink-100 sm:block">
              <Image
                src={p.src}
                alt={p.alt[locale]}
                fill
                sizes="25vw"
                className="object-cover"
                unoptimized
              />
            </div>
          ))}
        </section>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            {/* SCORE */}
            <div className="flex flex-wrap items-center gap-6 rounded-card border border-ink-100 bg-white p-6 shadow-soft">
              <RentoScoreBadge
                score={listing.rentoScore}
                label={t.score.label}
                outOf={t.score.outOf}
                size="md"
              />
              <div className="flex-1">
                <div className="grid gap-3 sm:grid-cols-5">
                  {(Object.keys(listing.scoreBreakdown) as Array<keyof typeof listing.scoreBreakdown>).map((k) => (
                    <div key={k}>
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                        {t.score.criteria[k]}
                      </div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-lg font-semibold text-ink-900">
                          {listing.scoreBreakdown[k]}
                        </span>
                        <span className="text-xs text-ink-400">/10</span>
                      </div>
                      <div className="mt-1 h-1 overflow-hidden rounded-pill bg-ink-100">
                        <div
                          className="h-full rounded-pill bg-gradient-to-r from-brand-500 to-violet-500"
                          style={{ width: `${listing.scoreBreakdown[k] * 10}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <section className="mt-10">
              <h2 className="text-2xl font-semibold text-ink-900">{t.description}</h2>
              <p className="mt-4 leading-relaxed text-ink-700">
                {listing.description[locale]}
              </p>
            </section>

            {/* DETAILS */}
            <section className="mt-10">
              <h2 className="text-2xl font-semibold text-ink-900">{t.details.title}</h2>
              <dl className="mt-4 grid gap-4 rounded-card border border-ink-100 bg-white p-6 shadow-soft sm:grid-cols-2 lg:grid-cols-3">
                <Detail label={t.details.area} value={localizedArea(listing.area, locale)} />
                <Detail label={t.details.bedrooms} value={listing.bedrooms} />
                <Detail label={t.details.bathrooms} value={listing.bathrooms} />
                <Detail label={t.details.furnished} value={listing.furnished ? dict.listings.filters.yes : dict.listings.filters.no} />
                <Detail label={t.details.availableFrom} value={formatDate(listing.availableFrom, locale)} />
                <Detail label={t.details.monthlyRent} value={formatPriceDJF(listing.priceMonthly, locale)} />
              </dl>
            </section>

            {/* MAP */}
            <section className="mt-10">
              <h2 className="text-2xl font-semibold text-ink-900">{t.location}</h2>
              <div className="mt-4 overflow-hidden rounded-card border border-ink-100 shadow-soft">
                <iframe
                  title={t.location}
                  src={mapSrc}
                  className="h-72 w-full border-0"
                  loading="lazy"
                />
              </div>
            </section>
          </div>

          {/* STICKY BOOKING/OFFER SIDEBAR */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-card border border-ink-100 bg-white p-6 shadow-card">
              <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                {t.details.monthlyRent}
              </div>
              <div className="mt-1 text-3xl font-semibold text-ink-900">
                {formatPriceDJF(listing.priceMonthly, locale)}
              </div>

              <form action="#" className="mt-5 space-y-3">
                <h3 className="text-base font-semibold text-ink-900">{t.visit.title}</h3>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-700">{t.visit.date}</span>
                  <input
                    type="date"
                    name="visitDate"
                    required
                    className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-700">{t.visit.time}</span>
                  <select
                    name="visitTime"
                    required
                    className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option value="09:00">09:00</option>
                    <option value="11:00">11:00</option>
                    <option value="15:00">15:00</option>
                    <option value="17:00">17:00</option>
                  </select>
                </label>
                <button
                  type="submit"
                  className="w-full rounded-pill bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  {t.visit.submit}
                </button>
                <p className="text-xs text-ink-400">{t.visit.smallprint}</p>
              </form>

              <div className="my-6 border-t border-ink-100" />

              <form action="#" className="space-y-3">
                <h3 className="text-base font-semibold text-ink-900">{t.offer.title}</h3>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-700">{t.offer.rent}</span>
                  <input
                    type="number"
                    name="proposedRent"
                    defaultValue={listing.priceMonthly}
                    className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-700">{t.offer.moveIn}</span>
                  <input
                    type="date"
                    name="moveInDate"
                    className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-700">{t.offer.message}</span>
                  <textarea
                    name="message"
                    rows={3}
                    className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full rounded-pill border border-brand-600 px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-600 hover:text-white"
                >
                  {t.offer.submit}
                </button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">
        {label}
      </dt>
      <dd className="mt-1 font-medium text-ink-900">{value}</dd>
    </div>
  );
}
