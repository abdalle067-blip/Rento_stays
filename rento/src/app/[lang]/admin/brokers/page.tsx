import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { isAdmin } from "@/lib/session";
import { listSubmissions as listBrokerSubmissions } from "@/lib/broker-storage";
import { PageHero } from "@/components/PageHero";

export default async function AdminBrokers({
  params,
}: PageProps<"/[lang]/admin/brokers">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);

  const dict = await getDictionary(locale);
  const t = dict.admin.brokers;
  const brokers = await listBrokerSubmissions();

  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {brokers.length === 0 ? (
          <div className="rounded-card border border-dashed border-ink-200 bg-white p-12 text-center text-ink-500 shadow-soft">
            {t.empty}
          </div>
        ) : (
          <ul className="space-y-3">
            {brokers.map((b) => (
              <li
                key={b.id}
                className="grid gap-3 rounded-card border border-ink-100 bg-white p-5 shadow-soft sm:grid-cols-[1fr_auto]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-base font-semibold text-ink-900">{b.fullName}</h3>
                    <span className="rounded-pill bg-gold-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-gold-800">
                      {b.status}
                    </span>
                  </div>
                  <dl className="mt-2 grid grid-cols-1 gap-1 text-sm text-ink-600 sm:grid-cols-3">
                    <div>
                      <dt className="text-[10px] uppercase text-ink-400">{t.phone}</dt>
                      <dd>{b.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-ink-400">{t.area}</dt>
                      <dd>{b.area}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-ink-400">{t.received}</dt>
                      <dd>{new Date(b.receivedAt).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB")}</dd>
                    </div>
                  </dl>
                  {b.idFileName && (
                    <p className="mt-2 text-xs text-ink-400">
                      {t.idFile}: {b.idFileName}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
