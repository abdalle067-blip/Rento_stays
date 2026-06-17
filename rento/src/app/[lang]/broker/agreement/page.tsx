import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { DataSafetyBadge } from "@/components/DataSafetyBadge";

export default async function BrokerAgreementPage({
  params,
}: PageProps<"/[lang]/broker/agreement">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const t = dict.broker.agreement;

  return (
    <article className="bg-background">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href={`/${locale}/broker/register`}
          className="text-sm text-ink-500 hover:text-brand-700"
        >
          ← {t.back}
        </Link>

        <header className="mt-6">
          <DataSafetyBadge label={dict.broker.trust.badge} />
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
            {t.title}
          </h1>
          <p className="mt-2 text-ink-500">{t.subtitle}</p>
          <p className="mt-1 text-xs text-ink-400">{t.lastUpdated}</p>
        </header>

        <ol className="mt-10 space-y-5">
          {t.points.map((p) => (
            <li
              key={p.title}
              className="rounded-card border border-ink-100 bg-white p-6 shadow-soft"
            >
              <h2 className="text-lg font-semibold text-ink-900">{p.title}</h2>
              <p className="mt-2 text-ink-700">{p.body}</p>
            </li>
          ))}
        </ol>

        <div
          className="mt-10 overflow-hidden rounded-card p-8 text-white shadow-card-hover"
          style={{ background: "linear-gradient(135deg, #1F4EEF 0%, #5734C0 100%)" }}
        >
          <p className="text-white/90">{t.acceptBlurb}</p>
          <Link
            href={`/${locale}/broker/register`}
            className="mt-5 inline-flex items-center gap-2 rounded-pill bg-white px-6 py-3 text-base font-semibold text-brand-700 transition hover:bg-ink-50"
          >
            {t.acceptCta} →
          </Link>
        </div>
      </div>
    </article>
  );
}
