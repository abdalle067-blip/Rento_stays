import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";

export default async function MarketReportPage({ params }: PageProps<"/[lang]/market-report">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.marketReport;
  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-card border border-dashed border-ink-200 bg-white p-10 text-center text-ink-500 shadow-soft">
          <div className="text-3xl">📊</div>
          <p className="mt-4">{t.comingSoon}</p>
        </div>
      </section>
    </>
  );
}
