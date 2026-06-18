import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { isAdmin } from "@/lib/session";
import { findBrokerById } from "@/lib/broker-storage";
import { getSubmission } from "@/lib/listing-storage";
import { RentoScoreBadge } from "@/components/RentoScoreBadge";
import { StatusBadge } from "@/components/StatusBadge";
import { formatPriceDJF } from "@/lib/utils";
import { approveSubmission, rejectSubmission, requestChanges } from "./actions";

export default async function ReviewPage({
  params,
}: PageProps<"/[lang]/admin/submissions/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);

  const dict = await getDictionary(locale);
  const t = dict.admin.review;
  const statusLabels = dict.broker.statuses;
  const submission = await getSubmission(id);
  if (!submission) notFound();
  const broker = await findBrokerById(submission.brokerId);
  const ai = submission.ai;

  const priceLabel =
    ai?.priceCheck.fairness === "below"
      ? t.priceLow
      : ai?.priceCheck.fairness === "above"
        ? t.priceHigh
        : t.priceFair;
  const priceColor =
    ai?.priceCheck.fairness === "below"
      ? "bg-brand-50 text-brand-700"
      : ai?.priceCheck.fairness === "above"
        ? "bg-rose-50 text-rose-700"
        : "bg-mint-50 text-emerald-700";

  return (
    <article className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href={`/${locale}/admin`} className="text-sm text-ink-500 hover:text-brand-700">
          ← {t.back}
        </Link>

        <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <StatusBadge status={submission.status} label={statusLabels[submission.status as keyof typeof statusLabels] ?? submission.status} />
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              {t.title}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              {t.broker}: <strong>{broker?.fullName ?? "—"}</strong> ·{" "}
              {t.brokerPhone}: {broker?.phone ?? "—"}
            </p>
            <p className="mt-0.5 text-xs text-ink-400">
              {t.submittedAt}: {new Date(submission.receivedAt).toLocaleString(locale === "fr" ? "fr-FR" : "en-GB")}
            </p>
          </div>
          {ai && (
            <RentoScoreBadge
              score={ai.draftScore}
              label={t.draftScore}
              outOf={dict.listing.score.outOf}
              size="md"
            />
          )}
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_minmax(280px,360px)]">
          {/* MAIN */}
          <div className="space-y-8">
            {/* Photos */}
            {ai && (
              <section className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
                <h2 className="text-lg font-semibold text-ink-900">{t.photosTitle}</h2>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {ai.photos.map((p) => (
                    <div key={p.publicPath} className="relative aspect-square overflow-hidden rounded-soft bg-ink-100">
                      <Image src={p.publicPath} alt="" fill sizes="200px" className="object-cover" unoptimized />
                      <div className="absolute bottom-1 left-1 rounded-pill bg-ink-900/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                        {p.label[locale]}
                      </div>
                    </div>
                  ))}
                </div>
                {ai.removedDuplicates > 0 && (
                  <p className="mt-3 text-xs text-ink-500">
                    {ai.removedDuplicates} duplicate photo(s) removed.
                  </p>
                )}
              </section>
            )}

            {/* Descriptions */}
            {ai && (
              <section className="grid gap-4 sm:grid-cols-2">
                <DescBox title={t.descriptionEn} body={ai.description.en} />
                <DescBox title={t.descriptionFr} body={ai.description.fr} />
              </section>
            )}

            {/* Original notes */}
            <section className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
              <h2 className="text-base font-semibold text-ink-900">{t.originalNotes}</h2>
              <p className="mt-2 text-sm text-ink-600">
                {submission.notes || <span className="italic text-ink-400">{t.originalNotesEmpty}</span>}
              </p>
            </section>

            {/* Flags */}
            <section className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
              <h2 className="text-base font-semibold text-ink-900">{t.flags}</h2>
              {ai && ai.flags.length === 0 ? (
                <p className="mt-2 text-sm text-emerald-700">{t.noFlags}</p>
              ) : (
                <ul className="mt-2 space-y-1 text-sm text-rose-700">
                  {(ai?.flags ?? []).map((f) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* SIDEBAR */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Price check */}
            {ai && (
              <div className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                  {t.priceFairness}
                </div>
                <div className={`mt-2 inline-flex rounded-pill px-3 py-1 text-xs font-semibold ${priceColor}`}>
                  {priceLabel}
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs text-ink-500">
                  <div>
                    <dt>Submitted</dt>
                    <dd className="text-base font-semibold text-ink-900">
                      {formatPriceDJF(submission.priceMonthly, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt>Avg in area</dt>
                    <dd className="text-base font-semibold text-ink-900">
                      {formatPriceDJF(ai.priceCheck.averageInArea, locale)}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt>Recommended range</dt>
                    <dd className="text-sm text-ink-700">
                      {formatPriceDJF(ai.priceCheck.recommendedMin, locale)} –{" "}
                      {formatPriceDJF(ai.priceCheck.recommendedMax, locale)}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Score breakdown */}
            {ai && (
              <div className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                  {t.scoreBreakdown}
                </div>
                <div className="mt-3 space-y-2">
                  {(Object.keys(ai.scoreBreakdown) as Array<keyof typeof ai.scoreBreakdown>).map((k) => (
                    <div key={k}>
                      <div className="flex justify-between text-xs">
                        <span className="text-ink-600">{dict.ai.criteria[k as keyof typeof dict.ai.criteria]}</span>
                        <span className="font-semibold text-ink-900">{ai.scoreBreakdown[k]}/2</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-pill bg-ink-100">
                        <div className="h-full rounded-pill bg-gradient-to-r from-brand-500 to-violet-500" style={{ width: `${(ai.scoreBreakdown[k] / 2) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location */}
            {ai && (
              <div className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                  {t.locationConfirmed}
                </div>
                <ul className="mt-3 space-y-1 text-sm text-ink-700">
                  {ai.locationCheck.nearLandmarks.map((l) => (
                    <li key={l.name}>· {l.name} — {l.km} km</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Approve action */}
            <form action={approveSubmission}>
              <input type="hidden" name="lang" value={locale} />
              <input type="hidden" name="id" value={submission.id} />
              <button
                type="submit"
                className="w-full rounded-pill bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
              >
                {t.approve}
              </button>
            </form>

            {/* Reject / request changes — single form, two buttons */}
            <form action={rejectSubmission} className="space-y-3 rounded-card border border-ink-100 bg-white p-5 shadow-soft">
              <input type="hidden" name="lang" value={locale} />
              <input type="hidden" name="id" value={submission.id} />
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-ink-700">{t.requestChanges} / {t.reject}</span>
                <textarea
                  name="reason"
                  rows={3}
                  placeholder={t.rejectionPlaceholder}
                  className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
                <span className="mt-1 block text-xs text-ink-400">{t.rejectionGuide}</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="submit"
                  formAction={requestChanges}
                  className="rounded-pill border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:border-brand-500 hover:text-brand-700"
                >
                  {t.requestChanges}
                </button>
                <button
                  type="submit"
                  className="rounded-pill border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  {t.reject}
                </button>
              </div>
            </form>
          </aside>
        </div>
      </div>
    </article>
  );
}

function DescBox({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
      <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">{title}</div>
      <p className="mt-2 text-sm text-ink-700">{body}</p>
    </div>
  );
}
