import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const SUPPORT_PHONE = "+253770000000";

export default async function BrokerThankYouPage({
  params,
}: PageProps<"/[lang]/broker/thank-you">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const t = dict.broker.thankYou;

  return (
    <section className="bg-hero-glow">
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-card border border-ink-100 bg-white p-8 shadow-card sm:p-10">
          <div className="inline-grid h-12 w-12 place-items-center rounded-pill bg-gradient-to-br from-brand-500 to-violet-600 text-white">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
            {t.title}
          </h1>
          <p className="mt-2 text-lg font-medium text-brand-700">{t.subtitle}</p>
          <p className="mt-4 text-ink-600">{t.body}</p>

          <h2 className="mt-8 text-xs font-semibold uppercase tracking-wide text-ink-400">
            {t.whatNext}
          </h2>
          <ol className="mt-3 space-y-3 text-sm text-ink-700">
            {t.steps.map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700"
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${SUPPORT_PHONE.replace(/[^\d]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-pill bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1ebe57]"
            >
              {t.supportCta}
            </a>
            <Link
              href={`/${locale}`}
              className="rounded-pill border border-ink-200 bg-white px-5 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-brand-500 hover:text-brand-700"
            >
              {t.backHome}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
