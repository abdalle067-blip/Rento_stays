import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function SubmitDonePage({
  params,
}: PageProps<"/[lang]/broker/submit/done">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const t = dict.broker.submitDone;
  return (
    <section className="bg-hero-glow">
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-card border border-ink-100 bg-white p-8 shadow-card text-center">
          <div className="mx-auto inline-grid h-14 w-14 place-items-center rounded-pill bg-gradient-to-br from-brand-500 to-violet-600 text-2xl text-white">
            ✓
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink-900">
            {t.title}
          </h1>
          <p className="mt-3 text-ink-600">{t.body}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${locale}/broker/dashboard`}
              className="rounded-pill bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
            >
              {t.ctaDashboard}
            </Link>
            <Link
              href={`/${locale}/broker/submit`}
              className="rounded-pill border border-ink-200 bg-white px-5 py-3 text-sm font-semibold text-ink-700 transition hover:border-brand-500 hover:text-brand-700"
            >
              {t.ctaAnother}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
