"use client";

import { useActionState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { brokerLogin, type BrokerLoginState } from "./actions";

const INITIAL: BrokerLoginState = { ok: true };

export function LoginForm({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const t = dict.broker.login;
  const [state, action, pending] = useActionState(brokerLogin, INITIAL);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="lang" value={lang} />
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-ink-700">{t.phone}</span>
        <input
          name="phone"
          type="tel"
          required
          placeholder={t.phonePlaceholder}
          autoComplete="tel"
          inputMode="tel"
          className="w-full rounded-soft border border-ink-200 bg-white px-3 py-2.5 text-base focus:border-brand-500 focus:outline-none"
        />
      </label>
      {state.error && (
        <div role="alert" className="rounded-soft border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {t.error}
        </div>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-pill bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? (lang === "fr" ? "Connexion…" : "Signing in…") : t.submit}
      </button>
    </form>
  );
}
