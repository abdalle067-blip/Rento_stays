"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { DJIBOUTI_AREAS } from "@/lib/seed-listings";
import { DataSafetyBadge } from "@/components/DataSafetyBadge";
import { PrivacyStatement } from "@/components/PrivacyStatement";
import { submitBrokerApplication, type BrokerFormState } from "../actions";

type Props = {
  lang: Locale;
  dict: Dictionary;
};

const INITIAL: BrokerFormState = { ok: true };

export function BrokerRegisterForm({ lang, dict }: Props) {
  const t = dict.broker.register;
  const errors = t.errors;
  const [state, formAction, isPending] = useActionState(submitBrokerApplication, INITIAL);
  const errorText = state.errorKey ? errors[state.errorKey] : undefined;

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="lang" value={lang} />

      {/* Personal info */}
      <fieldset className="rounded-card border border-ink-100 bg-white p-6 shadow-soft">
        <legend className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          {t.personalSection}
        </legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t.fullName} hint={t.fullNameHint}>
            <input
              name="fullName"
              type="text"
              required
              autoComplete="name"
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            />
          </Field>
          <Field label={t.phone} hint={t.phoneHint}>
            <input
              name="phone"
              type="tel"
              required
              placeholder={t.phonePlaceholder}
              autoComplete="tel"
              inputMode="tel"
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            />
          </Field>
        </div>
      </fieldset>

      {/* Business info */}
      <fieldset className="rounded-card border border-ink-100 bg-white p-6 shadow-soft">
        <legend className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          {t.businessSection}
        </legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t.area}>
            <select
              name="area"
              required
              defaultValue=""
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="" disabled>{t.areaPlaceholder}</option>
              {DJIBOUTI_AREAS.map((a) => (
                <option key={a.value} value={a.value}>
                  {lang === "fr" ? a.fr : a.en}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.propertiesCount}>
            <select
              name="propertiesCount"
              defaultValue=""
              className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t.propertiesAny}</option>
              <option value="1-5">1 – 5</option>
              <option value="6-15">6 – 15</option>
              <option value="16-30">16 – 30</option>
              <option value="30+">30+</option>
            </select>
          </Field>
        </div>
      </fieldset>

      {/* ID upload */}
      <fieldset className="rounded-card border border-ink-100 bg-white p-6 shadow-soft">
        <legend className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          {t.idSection}
        </legend>
        <div className="mt-4 space-y-3">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-ink-700">{t.idUpload}</span>
            <input
              name="idFile"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="block w-full rounded-soft border border-dashed border-ink-200 bg-ink-50 px-3 py-3 text-sm file:mr-3 file:rounded-pill file:border-0 file:bg-brand-600 file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-700"
            />
            <span className="mt-1.5 block text-xs text-ink-500">{t.idHint}</span>
          </label>
          <PrivacyStatement statement={dict.broker.trust.privacyStatement} />
        </div>
      </fieldset>

      {/* Agreement */}
      <fieldset className="rounded-card border border-ink-100 bg-white p-6 shadow-soft">
        <legend className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          {t.agreementSection}
        </legend>
        <p className="mt-3 text-sm text-ink-600">{t.agreementSummary}</p>
        <Link
          href={`/${lang}/broker/agreement`}
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
        >
          {t.agreementReadFull} →
        </Link>
        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-soft border border-ink-200 bg-ink-50 px-4 py-3 text-sm">
          <input
            type="checkbox"
            name="agreementConsent"
            required
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
          />
          <span className="text-ink-700">{t.agreementConsent}</span>
        </label>
      </fieldset>

      {errorText && (
        <div role="alert" className="rounded-soft border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorText}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <DataSafetyBadge label={dict.broker.trust.badge} />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-pill bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (lang === "fr" ? "Envoi…" : "Submitting…") : t.submit}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-ink-700">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-ink-500">{hint}</span>}
    </label>
  );
}
