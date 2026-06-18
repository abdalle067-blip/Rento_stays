import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { isAdmin } from "@/lib/session";
import { countByStatus, listPendingSubmissions } from "@/lib/listing-storage";
import { listSubmissions as listBrokerSubmissions } from "@/lib/broker-storage";
import { adminLogout } from "./login/actions";
import { StatusBadge } from "@/components/StatusBadge";
import { tpl } from "@/lib/utils";

export default async function AdminDashboardPage({
  params,
}: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  const dict = await getDictionary(locale);
  const t = dict.admin.dashboard;
  const statusLabels = dict.broker.statuses;
  const counts = await countByStatus();
  const queue = await listPendingSubmissions();
  const brokers = await listBrokerSubmissions();
  const recentBrokers = brokers.slice(0, 5);

  return (
    <div className="bg-background">
      <section className="bg-hero-glow border-b border-ink-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:px-8">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">
              Rento
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              {t.title}
            </h1>
          </div>
          <form action={adminLogout}>
            <input type="hidden" name="lang" value={locale} />
            <button
              type="submit"
              className="rounded-pill border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-brand-500 hover:text-brand-700"
            >
              {t.logout}
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label={t.queueLabel} value={counts.pending_admin} accent="gold" />
          <Stat label={t.processingLabel} value={counts.processing + counts.queued} accent="violet" />
          <Stat label={t.liveLabel} value={counts.live} accent="brand" />
          <Stat label={t.brokersLabel} value={brokers.length} accent="ink" />
        </div>

        {/* Queue */}
        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-xl font-semibold text-ink-900">
              {dict.admin.queue.title}
            </h2>
            <Link
              href={`/${locale}/admin/submissions`}
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              {t.viewAll} →
            </Link>
          </div>
          {queue.length === 0 ? (
            <div className="mt-4 rounded-card border border-dashed border-ink-200 bg-white p-8 text-center text-ink-500 shadow-soft">
              {dict.admin.queue.empty}
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {queue.slice(0, 6).map((s) => {
                const brokerName = brokers.find((b) => b.id === s.brokerId)?.fullName ?? "—";
                return (
                  <li
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-ink-100 bg-white p-4 shadow-soft"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={s.status} label={statusLabels[s.status as keyof typeof statusLabels] ?? s.status} />
                        <span className="text-xs text-ink-500">
                          {tpl(dict.admin.queue.from, { name: brokerName })}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-sm font-medium text-ink-900">
                        {s.ai?.description?.[locale]?.slice(0, 100) ?? `${s.propertyType} · ${s.bedroomsKey} br · ${s.area}`}
                      </div>
                    </div>
                    <Link
                      href={`/${locale}/admin/submissions/${s.id}`}
                      className="rounded-pill bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-soft hover:bg-brand-700"
                    >
                      {dict.admin.review.title} →
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recent broker applications */}
        <section className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-xl font-semibold text-ink-900">
              {dict.admin.brokers.title}
            </h2>
            <Link
              href={`/${locale}/admin/brokers`}
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              {t.viewAll} →
            </Link>
          </div>
          {recentBrokers.length === 0 ? (
            <div className="mt-4 rounded-card border border-dashed border-ink-200 bg-white p-8 text-center text-ink-500 shadow-soft">
              {dict.admin.brokers.empty}
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentBrokers.map((b) => (
                <li
                  key={b.id}
                  className="grid gap-2 rounded-card border border-ink-100 bg-white p-4 shadow-soft sm:grid-cols-[1fr_auto_auto] sm:items-center"
                >
                  <div>
                    <div className="text-sm font-semibold text-ink-900">{b.fullName}</div>
                    <div className="text-xs text-ink-500">{b.phone} · {b.area}</div>
                  </div>
                  <div className="text-xs text-ink-400">
                    {new Date(b.receivedAt).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB")}
                  </div>
                  <div className="text-[11px] font-semibold uppercase text-gold-700">
                    {b.status}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent: "gold" | "violet" | "brand" | "ink" }) {
  const tint =
    accent === "gold"
      ? "bg-gold-50 text-gold-800"
      : accent === "violet"
        ? "bg-violet-50 text-violet-700"
        : accent === "brand"
          ? "bg-brand-50 text-brand-700"
          : "bg-ink-100 text-ink-700";
  return (
    <div className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
      <div className={`inline-flex rounded-pill px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${tint}`}>
        {label}
      </div>
      <div className="mt-3 text-3xl font-semibold text-ink-900">{value}</div>
    </div>
  );
}
