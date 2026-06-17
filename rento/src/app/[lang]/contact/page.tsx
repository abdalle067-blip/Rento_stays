import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";

const PHONE = "+253770000000";
const EMAIL = "hello@rento.dj";

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.contact;
  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <a
          href={`https://wa.me/${PHONE.replace(/[^\d]/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-card border border-ink-100 bg-white p-6 shadow-soft transition hover:shadow-card-hover"
        >
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-pill bg-[#25D366] text-white">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
                <path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.77.46 3.45 1.34 4.95L2 22l5.18-1.36A9.96 9.96 0 0012.04 22c5.52 0 10-4.48 10-10s-4.48-10-10-10z"/>
              </svg>
            </div>
            <div>
              <div className="text-lg font-semibold text-ink-900">{t.whatsappCta}</div>
              <div className="text-sm text-ink-500">{PHONE}</div>
            </div>
          </div>
        </a>
        <div className="mt-6 rounded-card border border-ink-100 bg-white p-6 shadow-soft">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">
            {t.emailLabel}
          </div>
          <a href={`mailto:${EMAIL}`} className="mt-1 block font-medium text-brand-700 hover:underline">
            {EMAIL}
          </a>
        </div>
      </section>
    </>
  );
}
