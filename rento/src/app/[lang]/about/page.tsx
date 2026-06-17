import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.about;
  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-card border border-ink-100 bg-white p-8 shadow-soft">
          <h2 className="text-2xl font-semibold text-ink-900">{t.missionTitle}</h2>
          <p className="mt-4 leading-relaxed text-ink-700">{t.missionBody}</p>
        </div>
        <div className="mt-6 rounded-card border border-ink-100 bg-white p-8 shadow-soft">
          <h2 className="text-2xl font-semibold text-ink-900">{t.founderTitle}</h2>
          <p className="mt-4 leading-relaxed text-ink-700">{t.founderBody}</p>
        </div>
      </section>
    </>
  );
}
