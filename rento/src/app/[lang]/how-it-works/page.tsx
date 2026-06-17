import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";

export default async function HowItWorksPage({ params }: PageProps<"/[lang]/how-it-works">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.howItWorks;
  const steps = dict.home.howItWorks.steps;

  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold text-ink-900">{t.forClientsTitle}</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="rounded-card border border-ink-100 bg-white p-6 shadow-soft"
            >
              <div className="grid h-10 w-10 place-items-center rounded-pill bg-gradient-to-br from-brand-500 to-violet-600 text-base font-semibold text-white">
                {i + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink-900">{step.title}</h3>
              <p className="mt-2 text-sm text-ink-500">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-ink-900">{t.comparisonTitle}</h2>
          <div className="mt-6 overflow-hidden rounded-card border border-ink-100 bg-white shadow-soft">
            <table className="min-w-full text-sm">
              <thead className="bg-ink-50 text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-3">{t.comparison.headers.criterion}</th>
                  <th className="px-4 py-3 text-brand-700">{t.comparison.headers.rento}</th>
                  <th className="px-4 py-3">{t.comparison.headers.traditional}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {t.comparison.rows.map((row) => (
                  <tr key={row.criterion}>
                    <td className="px-4 py-3 font-medium text-ink-900">{row.criterion}</td>
                    <td className="px-4 py-3 text-ink-700">
                      <span className="me-2 inline-grid h-5 w-5 place-items-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700" aria-hidden>✓</span>
                      {row.rento}
                    </td>
                    <td className="px-4 py-3 text-ink-400">{row.traditional}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
