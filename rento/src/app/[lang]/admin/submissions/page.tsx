import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { isAdmin } from "@/lib/session";
import { listAllSubmissions } from "@/lib/listing-storage";
import { listSubmissions as listBrokerSubmissions } from "@/lib/broker-storage";
import { StatusBadge } from "@/components/StatusBadge";
import { PageHero } from "@/components/PageHero";
import { tpl } from "@/lib/utils";

export default async function AdminAllSubmissions({
  params,
}: PageProps<"/[lang]/admin/submissions">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);

  const dict = await getDictionary(locale);
  const statusLabels = dict.broker.statuses;
  const submissions = await listAllSubmissions();
  const brokers = await listBrokerSubmissions();

  return (
    <>
      <PageHero title={dict.admin.queue.title} subtitle={dict.admin.queue.subtitle} />
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {submissions.length === 0 ? (
          <div className="rounded-card border border-dashed border-ink-200 bg-white p-12 text-center text-ink-500 shadow-soft">
            {dict.admin.queue.empty}
          </div>
        ) : (
          <ul className="space-y-3">
            {submissions.map((s) => {
              const brokerName = brokers.find((b) => b.id === s.brokerId)?.fullName ?? "—";
              return (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-ink-100 bg-white p-4 shadow-soft"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={s.status} label={statusLabels[s.status as keyof typeof statusLabels] ?? s.status} />
                      <span className="text-xs text-ink-500">{tpl(dict.admin.queue.from, { name: brokerName })}</span>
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
    </>
  );
}
