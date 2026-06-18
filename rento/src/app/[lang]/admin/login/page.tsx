import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";
import { isAdmin } from "@/lib/session";
import { AdminLoginForm } from "./LoginForm";

export default async function AdminLoginPage({
  params,
}: PageProps<"/[lang]/admin/login">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  if (await isAdmin()) redirect(`/${locale}/admin`);
  const dict = await getDictionary(locale);
  const t = dict.admin.login;
  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-card border border-ink-100 bg-white p-6 shadow-card">
          <AdminLoginForm lang={locale} dict={dict} />
        </div>
      </section>
    </>
  );
}
