import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { findBrokerById } from "@/lib/broker-storage";
import { getBrokerId } from "@/lib/session";
import { listSubmissionsByBroker, type SubmissionStatus } from "@/lib/listing-storage";
import { StatusBadge } from "@/components/StatusBadge";
import { formatPriceDJF, tpl } from "@/lib/utils";
import { brokerLogout } from "../login/actions";

export default async function BrokerDashboardPage({
  params,
}: PageProps<"/[lang]/broker/dashboard">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const brokerId = await getBrokerId();
  if (!brokerId) redirect(`/${locale}/broker/login`);
  const broker = await findBrokerById(brokerId);
  if (!broker) redirect(`/${locale}/broker/login`);

  const dict = await getDictionary(locale);
  const t = dict.broker.dashboard;
  const statusLabels = dict.broker.statuses;
  const submissions = await listSubmissionsByBroker(broker.id);

  return (
    <div className="bg-background">
      {/* Top welcome bar */}
      <section className="bg-hero-glow border-b border-ink-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-10 sm:px-6 lg:px-8">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
              {t.title}
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              {tpl(t.greeting, { name: broker.fullName.split(" ")[0] })}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/${locale}/broker/submit`}
              className="rounded-pill px-5 py-3 text-sm font-semibold text-ink-900 shadow-card-hover transition hover:brightness-105"
              style={{ background: "linear-gradient(135deg, #E0BF5B 0%, #C9A84C 100%)" }}
            >
              + {t.newSubmissionCta}
            </Link>
            <form action={brokerLogout}>
              <input type="hidden" name="lang" value={locale} />
              <button
                type="submit"
                className="rounded-pill border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-brand-500 hover:text-brand-700"
              >
                {t.logout}
              </button>
            </form>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_minmax(280px,340px)]">
          {/* My Submissions */}
          <section>
            <h2 className="text-xl font-semibold text-ink-900">{t.sections.submissions}</h2>
            {submissions.length === 0 ? (
              <div className="mt-4 rounded-card border border-dashed border-ink-200 bg-white p-8 text-center shadow-soft">
                <p className="text-ink-500">{t.submissionsEmpty}</p>
                <Link
                  href={`/${locale}/broker/submit`}
                  className="mt-5 inline-flex rounded-pill bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-brand-700"
                >
                  {t.submissionsEmptyCta}
                </Link>
              </div>
            ) : (
              <ul className="mt-4 space-y-4">
                {submissions.map((s) => {
                  const cover = s.ai?.photos[0]?.publicPath;
                  return (
                    <li
                      key={s.id}
                      className="flex gap-4 rounded-card border border-ink-100 bg-white p-4 shadow-soft"
                    >
                      <div className="relative aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-soft bg-ink-100 sm:w-40">
                        {cover ? (
                          <Image
                            src={cover}
                            alt=""
                            fill
                            sizes="160px"
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-3xl text-ink-300">⏳</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <StatusBadge status={s.status} label={statusLabels[s.status as keyof typeof statusLabels] ?? s.status} />
                        <h3 className="mt-2 truncate text-base font-semibold text-ink-900">
                          {s.ai?.description ? (locale === "fr" ? "" : "") : ""}{shortTitle(s, locale)}
                        </h3>
                        <div className="mt-1 text-sm text-ink-500">
                          {formatPriceDJF(s.priceMonthly, locale)} · {locale === "fr" ? "soumis" : "submitted"} {new Date(s.receivedAt).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB")}
                        </div>
                        {s.status === "live" && (
                          <Link
                            href={`/${locale}/listings/${s.slug}`}
                            className="mt-2 inline-flex text-sm font-semibold text-brand-700 hover:underline"
                          >
                            {t.viewListing} →
                          </Link>
                        )}
                        {s.status === "rejected" && s.rejectionReason && (
                          <p className="mt-2 rounded-soft bg-rose-50 px-3 py-2 text-xs text-rose-700">
                            {s.rejectionReason}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Inquiries */}
            <h2 className="mt-12 text-xl font-semibold text-ink-900">{t.sections.inquiries}</h2>
            <div className="mt-4 rounded-card border border-dashed border-ink-200 bg-white p-6 text-center text-sm text-ink-500 shadow-soft">
              {t.inquiriesEmpty}
            </div>
          </section>

          {/* Earnings */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-xl font-semibold text-ink-900">{t.sections.earnings}</h2>
            <div className="mt-4 rounded-card border border-ink-100 bg-white p-6 shadow-soft">
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                    {t.earnings.total}
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-ink-900">0 DJF</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                    {t.earnings.pending}
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-ink-900">0 DJF</dd>
                </div>
              </dl>
              <div className="mt-6 border-t border-ink-100 pt-5">
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                  {t.earnings.history}
                </div>
                <p className="mt-2 text-sm text-ink-500">{t.earnings.empty}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function shortTitle(
  s: { area: string; propertyType: string; bedrooms: number; bedroomsKey: string; ai: { title?: { en: string; fr: string } } | null },
  locale: Locale,
): string {
  if (s.ai && (s.ai as { title?: { en: string; fr: string } }).title) {
    const titles = (s.ai as { title: { en: string; fr: string } }).title;
    return titles[locale];
  }
  const t = s.propertyType.charAt(0).toUpperCase() + s.propertyType.slice(1);
  const br = s.bedroomsKey === "studio" ? "studio" : `${s.bedrooms}-bedroom`;
  return `${t} (${br}) — ${s.area}`;
}
