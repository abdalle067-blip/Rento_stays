import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { ListingCard } from "@/components/ListingCard";
import { DJIBOUTI_AREAS } from "@/lib/seed-listings";
import { getAllListings } from "@/lib/listings-merge";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const t = dict.home;
  const featured = (await getAllListings()).slice(0, 3);
  const addedTodayLabel = locale === "fr" ? "Ajouté aujourd'hui" : "Added Today";

  return (
    <>
      {/* HERO */}
      <section className="bg-hero-glow relative overflow-hidden">
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:px-8">
          <div className="self-center">
            <div className="inline-flex items-center gap-2 rounded-pill bg-white/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-700 shadow-soft">
              <span className="grid h-2 w-2 place-items-center rounded-full bg-brand-500" aria-hidden />
              {t.hero.eyebrow}
            </div>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.05] tracking-tight text-ink-900 sm:text-6xl lg:text-7xl">
              {t.hero.title.split(" ").map((word, i, arr) =>
                i === arr.length - 1 ? (
                  <span key={i} className="bg-gradient-to-r from-brand-600 to-violet-600 bg-clip-text text-transparent">
                    {word}
                  </span>
                ) : (
                  <span key={i}>{word} </span>
                ),
              )}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-500">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/${locale}/listings?service=homes`}
                className="rounded-pill bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
              >
                {t.hero.primaryCta}
              </Link>
              <Link
                href={`/${locale}/listings?service=stays`}
                className="rounded-pill border border-ink-200 bg-white px-6 py-3 text-sm font-semibold text-ink-700 transition hover:border-brand-500 hover:text-brand-700"
              >
                {t.hero.secondaryCta}
              </Link>
            </div>
          </div>

          {/* SEARCH PANEL */}
          <form
            action={`/${locale}/listings`}
            method="get"
            className="rounded-card border border-ink-100 bg-white p-6 text-ink-900 shadow-card lg:self-end"
          >
            <h2 className="text-lg font-semibold">{t.search.title}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label={t.search.service}>
                <select
                  name="service"
                  defaultValue="homes"
                  className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                >
                  <option value="homes">{t.search.serviceHomes}</option>
                  <option value="stays" disabled>{t.search.serviceStays}</option>
                </select>
              </Field>
              <Field label={t.search.area}>
                <select
                  name="area"
                  defaultValue=""
                  className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                >
                  <option value="">{t.search.areaPlaceholder}</option>
                  {DJIBOUTI_AREAS.map((a) => (
                    <option key={a.value} value={a.value}>
                      {locale === "fr" ? a.fr : a.en}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t.search.budget}>
                <input
                  name="maxPrice"
                  type="number"
                  inputMode="numeric"
                  placeholder={t.search.budgetPlaceholder}
                  className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </Field>
              <Field label={t.search.rooms}>
                <select
                  name="rooms"
                  defaultValue=""
                  className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                >
                  <option value="">{t.search.roomsAny}</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </Field>
            </div>
            <button
              type="submit"
              className="mt-5 w-full rounded-pill bg-ink-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink-800"
            >
              {t.search.submit}
            </button>
          </form>
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
            {t.services.title}
          </h2>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <article className="rounded-card border border-ink-100 bg-white p-8 shadow-soft">
            <div className="inline-flex rounded-pill bg-brand-50 px-3 py-1 text-xs font-semibold uppercase text-brand-700">
              {t.services.homes.tag}
            </div>
            <h3 className="mt-4 text-2xl font-semibold text-ink-900">
              {t.services.homes.name}
            </h3>
            <p className="mt-3 text-ink-500">{t.services.homes.description}</p>
            <ul className="mt-6 space-y-2 text-sm text-ink-700">
              {t.services.homes.points.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <span aria-hidden className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700">✓</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <Link
              href={`/${locale}/listings?service=homes`}
              className="mt-8 inline-flex items-center gap-1 rounded-pill bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              {dict.common.cta.browse} →
            </Link>
          </article>
          <article className="rounded-card border border-violet-100 bg-violet-50/40 p-8 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="inline-flex rounded-pill bg-violet-100 px-3 py-1 text-xs font-semibold uppercase text-violet-700">
                {t.services.stays.tag}
              </div>
              <span className="rounded-pill bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-violet-700">
                {t.services.stays.comingSoon}
              </span>
            </div>
            <h3 className="mt-4 text-2xl font-semibold text-ink-900">
              {t.services.stays.name}
            </h3>
            <p className="mt-3 text-ink-500">{t.services.stays.description}</p>
            <ul className="mt-6 space-y-2 text-sm text-ink-700">
              {t.services.stays.points.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <span aria-hidden className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-violet-100 text-[10px] font-bold text-violet-700">✓</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* FEATURED LISTINGS */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
                {t.featured.title}
              </h2>
              <p className="mt-2 text-ink-500">{t.featured.subtitle}</p>
            </div>
            <Link
              href={`/${locale}/listings`}
              className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
            >
              {dict.common.cta.viewAll} →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((l) => (
              <ListingCard key={l.slug} listing={l} lang={locale} dict={dict} badge={addedTodayLabel} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
            {t.howItWorks.title}
          </h2>
          <p className="mt-3 text-ink-500">{t.howItWorks.subtitle}</p>
        </div>
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.howItWorks.steps.map((step, i) => (
            <li
              key={step.title}
              className="relative overflow-hidden rounded-card border border-ink-100 bg-white p-6 shadow-soft"
            >
              <div className="grid h-10 w-10 place-items-center rounded-pill bg-gradient-to-br from-brand-500 to-violet-600 text-base font-semibold text-white">
                {i + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-ink-500">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 text-center">
          <Link
            href={`/${locale}/how-it-works`}
            className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
          >
            {dict.common.cta.learnMore} →
          </Link>
        </div>
      </section>

      {/* GUARANTEE */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div
          className="relative mx-auto max-w-5xl overflow-hidden rounded-card p-10 text-white shadow-card-hover"
          style={{
            background: "linear-gradient(135deg, #1F4EEF 0%, #5734C0 100%)",
          }}
        >
          <div
            aria-hidden
            className="absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-30 blur-3xl"
            style={{ background: "radial-gradient(circle, #fff, transparent)" }}
          />
          <div className="relative grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
            <div className="grid h-28 w-28 place-items-center rounded-full border-2 border-white/40 text-4xl font-semibold">
              48h
            </div>
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {t.guarantee.title}
              </h2>
              <p className="mt-4 max-w-2xl text-lg text-white/90">{t.guarantee.body}</p>
              <Link
                href={`/${locale}/guarantee`}
                className="mt-6 inline-flex items-center gap-1 rounded-pill bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-ink-50"
              >
                {t.guarantee.cta} →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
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
