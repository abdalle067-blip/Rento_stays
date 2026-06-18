"use client";

import { useActionState, useState, useRef } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { SUBMIT_NEIGHBORHOODS } from "@/lib/seed-listings";
import { submitProperty, type SubmitState } from "./actions";

const INITIAL: SubmitState = { ok: true };

const TYPES = ["apartment", "villa", "studio", "room"] as const;
const BR = ["studio", "1", "2", "3", "4+"] as const;

export function SubmitForm({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const t = dict.broker.submit;
  const [state, action, pending] = useActionState(submitProperty, INITIAL);
  const [photoCount, setPhotoCount] = useState(0);
  const [type, setType] = useState<string>("");
  const [bedrooms, setBedrooms] = useState<string>("");
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const onPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoCount(e.target.files?.length ?? 0);
  };

  const errorText = state.errorKey ? t.errors[state.errorKey] : undefined;

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="propertyType" value={type} />
      <input type="hidden" name="bedroomsKey" value={bedrooms} />

      {/* Photos */}
      <Section step={1} total={6} title={t.photos.title} hint={t.photos.hint}>
        <input
          ref={photoInputRef}
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          required
          capture="environment"
          onChange={onPhotoChange}
          className="hidden"
          id="rento-photos-input"
        />
        <label
          htmlFor="rento-photos-input"
          className="flex cursor-pointer items-center justify-center gap-3 rounded-card border-2 border-dashed border-brand-300 bg-brand-50 px-6 py-10 text-center transition hover:border-brand-500 hover:bg-brand-100"
        >
          <svg viewBox="0 0 24 24" className="h-9 w-9 text-brand-600" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h3l2-3h8l2 3h3a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
          <span className="text-left">
            <span className="block text-base font-semibold text-ink-900">
              {t.photos.cta}
            </span>
            <span className="block text-xs text-ink-500">3 – 20</span>
          </span>
        </label>
        {photoCount > 0 && (
          <p className="mt-2 text-sm font-medium text-brand-700">
            {t.photos.selected.replace("{n}", String(photoCount))}
          </p>
        )}
      </Section>

      {/* Location */}
      <Section step={2} total={6} title={t.location.title}>
        <select
          name="area"
          required
          defaultValue=""
          className="w-full rounded-soft border border-ink-200 bg-white px-3 py-3 text-base focus:border-brand-500 focus:outline-none"
        >
          <option value="" disabled>{t.location.neighborhoodPlaceholder}</option>
          {SUBMIT_NEIGHBORHOODS.map((slug) => (
            <option key={slug} value={slug}>
              {t.location.neighborhoods[slug]}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-ink-500">{t.location.mapHint}</p>
      </Section>

      {/* Type */}
      <Section step={3} total={6} title={t.type.title}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TYPES.map((tp) => (
            <button
              type="button"
              key={tp}
              onClick={() => setType(tp)}
              className={`rounded-card border px-4 py-5 text-base font-semibold transition ${
                type === tp
                  ? "border-brand-600 bg-brand-50 text-brand-700 shadow-soft"
                  : "border-ink-200 bg-white text-ink-700 hover:border-brand-400"
              }`}
            >
              {t.type[tp]}
            </button>
          ))}
        </div>
      </Section>

      {/* Bedrooms */}
      <Section step={4} total={6} title={t.bedrooms.title}>
        <div className="grid grid-cols-5 gap-3">
          {BR.map((br) => {
            const labelKey = br === "studio" ? "studio" : br === "4+" ? "fourPlus" : (br === "1" ? "one" : br === "2" ? "two" : "three");
            return (
              <button
                type="button"
                key={br}
                onClick={() => setBedrooms(br)}
                className={`rounded-card border px-2 py-5 text-base font-semibold transition ${
                  bedrooms === br
                    ? "border-brand-600 bg-brand-50 text-brand-700 shadow-soft"
                    : "border-ink-200 bg-white text-ink-700 hover:border-brand-400"
                }`}
              >
                {t.bedrooms[labelKey as keyof typeof t.bedrooms]}
              </button>
            );
          })}
        </div>
      </Section>

      {/* Rent */}
      <Section step={5} total={6} title={t.rent.title}>
        <input
          name="priceMonthly"
          type="number"
          inputMode="numeric"
          min={1000}
          step={1000}
          required
          placeholder={t.rent.placeholder}
          className="w-full rounded-soft border border-ink-200 bg-white px-3 py-3 text-base focus:border-brand-500 focus:outline-none"
        />
      </Section>

      {/* Notes */}
      <Section step={6} total={6} title={t.notes.title} hint={t.notes.subtitle}>
        <textarea
          name="notes"
          rows={3}
          placeholder={t.notes.placeholder}
          className="w-full rounded-soft border border-ink-200 bg-white px-3 py-3 text-base focus:border-brand-500 focus:outline-none"
        />
      </Section>

      {errorText && (
        <div role="alert" className="rounded-soft border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorText}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-pill px-6 py-4 text-base font-semibold text-ink-900 shadow-card-hover transition hover:brightness-105 disabled:opacity-60"
        style={{
          background: "linear-gradient(135deg, #E0BF5B 0%, #C9A84C 100%)",
        }}
      >
        {pending ? t.submitting : t.submit}
      </button>
    </form>
  );
}

function Section({
  step,
  total,
  title,
  hint,
  children,
}: {
  step: number;
  total: number;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-card border border-ink-100 bg-white p-5 shadow-soft">
      <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-700">
        {step} / {total}
      </div>
      <h2 className="mt-1 text-lg font-semibold text-ink-900">{title}</h2>
      {hint && <p className="mt-1 text-sm text-ink-500">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
