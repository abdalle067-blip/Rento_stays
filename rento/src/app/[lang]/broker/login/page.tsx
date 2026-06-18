import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";
import { getBrokerId } from "@/lib/session";
import { LoginForm } from "./LoginForm";

export default async function BrokerLoginPage({
  params,
}: PageProps<"/[lang]/broker/login">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const existing = await getBrokerId();
  if (existing) redirect(`/${locale}/broker/dashboard`);
  const dict = await getDictionary(locale);
  const t = dict.broker.login;
  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-card border border-ink-100 bg-white p-6 shadow-card">
          <LoginForm lang={locale} dict={dict} />
        </div>
        <p className="mt-6 text-center text-sm text-ink-500">
          {t.noAccount}{" "}
          <Link
            href={`/${locale}/broker/register`}
            className="font-semibold text-brand-700 hover:underline"
          >
            {t.noAccountCta} →
          </Link>
        </p>
      </section>
    </>
  );
}
