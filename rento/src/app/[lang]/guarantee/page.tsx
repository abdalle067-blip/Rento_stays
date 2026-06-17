import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";

export default async function GuaranteePage({ params }: PageProps<"/[lang]/guarantee">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.guarantee;
  return (
    <>
      <PageHero title={t.title} />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-card p-10 text-white shadow-card-hover"
          style={{ background: "linear-gradient(135deg, #1F4EEF 0%, #5734C0 100%)" }}
        >
          <div className="text-4xl font-semibold">48h</div>
          <p className="mt-3 text-lg leading-relaxed text-white/95">{t.promise}</p>
        </div>
        <h2 className="mt-12 text-2xl font-semibold text-ink-900">
          {lang === "fr" ? "Comment ça marche" : "How it works"}
        </h2>
        <p className="mt-4 leading-relaxed text-ink-700">{t.howItWorks}</p>
        <p className="mt-8 text-xs text-ink-400">{t.smallprint}</p>
      </section>
    </>
  );
}
