import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Listing } from "@/lib/seed-listings";
import { localizedArea } from "@/lib/seed-listings";
import { formatPriceDJF, tpl } from "@/lib/utils";

type Props = {
  listing: Listing;
  lang: Locale;
  dict: Dictionary;
  badge?: string;
};

export function ListingCard({ listing, lang, dict, badge }: Props) {
  const t = dict.listings.card;
  return (
    <Link
      href={`/${lang}/listings/${listing.slug}`}
      className="group block overflow-hidden rounded-card border border-ink-100 bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:shadow-card-hover"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink-100">
        <Image
          src={listing.cover}
          alt={listing.title[lang]}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
          unoptimized
        />
        {badge && (
          <div className="absolute left-3 top-3 rounded-pill bg-white/95 px-3 py-1 text-[11px] font-semibold text-ink-700 shadow-soft">
            {badge}
          </div>
        )}
        <button
          type="button"
          aria-label="Save"
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-ink-400 shadow-soft transition hover:text-rose-500"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
        </button>
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-pill bg-ink-900/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
          <span aria-hidden className="text-brand-300">★</span>
          {listing.rentoScore.toFixed(1)}
        </div>
      </div>
      <div className="p-5">
        <div className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          {localizedArea(listing.area, lang)}
          {listing.furnished && <span className="ms-2 text-ink-400">· {t.furnished}</span>}
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold text-ink-900 group-hover:text-brand-700">
          {listing.title[lang]}
        </h3>
        <div className="mt-3 flex items-baseline justify-between">
          <div>
            <span className="text-xl font-bold text-ink-900">
              {formatPriceDJF(listing.priceMonthly, lang)}
            </span>
            <span className="text-sm text-ink-400">{t.perMonth}</span>
          </div>
          <div className="text-sm font-medium text-ink-500">
            {tpl(t.bedrooms, { n: listing.bedrooms })} · {tpl(t.bathrooms, { n: listing.bathrooms })}
          </div>
        </div>
      </div>
    </Link>
  );
}
