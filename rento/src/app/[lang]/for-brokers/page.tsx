import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { BrokerFAQ } from "@/components/BrokerFAQ";
import { DataSafetyBadge } from "@/components/DataSafetyBadge";

export default async function ForBrokersPage({
  params,
}: PageProps<"/[lang]/for-brokers">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const t = dict.broker.landing;

  return (
    <>
      {/* HERO */}
      <section className="bg-hero-glow relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24 lg:px-8">
          <div className="self-center">
            <DataSafetyBadge label={dict.broker.trust.badge} />
            <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              {t.headline}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-500">
              {t.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/${locale}/broker/register`}
                className="rounded-pill bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
              >
                {t.primaryCta}
              </Link>
              <Link
                href={`/${locale}/broker/agreement`}
                className="rounded-pill border border-ink-200 bg-white px-6 py-3 text-sm font-semibold text-ink-700 transition hover:border-brand-500 hover:text-brand-700"
              >
                {t.secondaryCta}
              </Link>
            </div>
          </div>

          {/* Earnings visual */}
          <div
            className="relative self-center overflow-hidden rounded-card p-8 text-white shadow-card-hover lg:p-10"
            style={{ background: "linear-gradient(135deg, #1F4EEF 0%, #5734C0 100%)" }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-25 blur-3xl"
              style={{ background: "radial-gradient(circle, #fff, transparent)" }}
            />
            <div className="relative">
              <div className="text-xs font-semibold uppercase tracking-wide text-white/70">
                {locale === "fr" ? "Exemple de gain" : "Sample earning"}
              </div>
              <div className="mt-3 text-5xl font-semibold tracking-tight">220k</div>
              <div className="text-sm text-white/80">DJF · {locale === "fr" ? "loyer mensuel" : "monthly rent"}</div>
              <div className="mt-6 h-px bg-white/20" />
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs uppercase text-white/70">{locale === "fr" ? "Commission Rento" : "Rento commission"}</div>
                  <div className="mt-1 text-xl font-semibold">33,000 DJF</div>
                  <div className="text-xs text-white/70">15% × 220k</div>
                </div>
                <div>
                  <div className="text-xs uppercase text-white/70">{locale === "fr" ? "Votre part" : "Your share"}</div>
                  <div className="mt-1 text-2xl font-bold">≈ 18,150 DJF</div>
                  <div className="text-xs text-white/70">55% {locale === "fr" ? "de la commission" : "of commission"}</div>
                </div>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 rounded-pill bg-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide">
                {locale === "fr" ? "Payé sous 7 jours par mobile money" : "Paid within 7 days via mobile money"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
          {t.benefitsTitle}
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.benefits.map((b) => (
            <article key={b.title} className="rounded-card border border-ink-100 bg-white p-6 shadow-soft">
              <div className="inline-grid h-10 w-10 place-items-center rounded-pill bg-gradient-to-br from-brand-500 to-violet-600 text-white">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink-900">{b.title}</h3>
              <p className="mt-2 text-sm text-ink-500">{b.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
            {t.howTitle}
          </h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.howSteps.map((step, i) => (
              <li key={step.title} className="rounded-card border border-ink-100 bg-white p-6 shadow-soft">
                <div className="grid h-10 w-10 place-items-center rounded-pill bg-gradient-to-br from-brand-500 to-violet-600 text-base font-semibold text-white">
                  {i + 1}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-ink-900">{step.title}</h3>
                <p className="mt-2 text-sm text-ink-500">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TRUST BLOCK */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-card border border-violet-100 bg-violet-50/40 p-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <div className="inline-grid h-16 w-16 place-items-center rounded-pill bg-white text-violet-600 shadow-soft">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-ink-900">{t.trustTitle}</h2>
            <p className="mt-3 text-ink-600">{t.trustBody}</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <BrokerFAQ title={dict.broker.faq.title} items={dict.broker.faq.items} />
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6 lg:px-8">
        <div
          className="overflow-hidden rounded-card p-10 text-center text-white shadow-card-hover"
          style={{ background: "linear-gradient(135deg, #1F4EEF 0%, #5734C0 100%)" }}
        >
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t.ctaSection}</h2>
          <Link
            href={`/${locale}/broker/register`}
            className="mt-6 inline-flex items-center gap-1 rounded-pill bg-white px-6 py-3 text-sm font-semibold text-brand-700 transition hover:bg-ink-50"
          >
            {t.ctaSectionCta} →
          </Link>
        </div>
      </section>
    </>
  );
}
