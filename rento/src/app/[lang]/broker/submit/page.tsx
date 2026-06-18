import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";
import { findBrokerById } from "@/lib/broker-storage";
import { getBrokerId } from "@/lib/session";
import { SubmitForm } from "./SubmitForm";

export default async function SubmitPage({
  params,
}: PageProps<"/[lang]/broker/submit">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const brokerId = await getBrokerId();
  if (!brokerId) redirect(`/${locale}/broker/login`);
  const broker = await findBrokerById(brokerId);
  if (!broker) redirect(`/${locale}/broker/login`);
  const dict = await getDictionary(locale);
  const t = dict.broker.submit;
  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <SubmitForm lang={locale} dict={dict} />
      </section>
    </>
  );
}
