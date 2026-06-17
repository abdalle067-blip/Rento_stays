import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";
import { BrokerRegisterForm } from "./BrokerRegisterForm";

const SUPPORT_PHONE = "+253770000000";

export default async function BrokerRegisterPage({
  params,
}: PageProps<"/[lang]/broker/register">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const t = dict.broker.register;

  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="mb-8 text-ink-600">{t.intro}</p>
        <BrokerRegisterForm lang={locale} dict={dict} />
        <div className="mt-10 rounded-soft bg-ink-50 px-4 py-3 text-center text-sm text-ink-600">
          {dict.broker.supportLabel} —{" "}
          <a
            href={`https://wa.me/${SUPPORT_PHONE.replace(/[^\d]/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand-700 hover:underline"
          >
            {dict.broker.supportPhone}
          </a>
        </div>
        <div className="mt-6 text-center text-xs text-ink-400">
          <Link href={`/${locale}/for-brokers`} className="hover:text-brand-700">
            ← {lang === "fr" ? "Retour" : "Back"}
          </Link>
        </div>
      </section>
    </>
  );
}
