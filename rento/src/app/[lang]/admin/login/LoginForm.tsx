"use client";

import { useActionState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { adminLogin, type AdminLoginState } from "./actions";

const INITIAL: AdminLoginState = { ok: true };

export function AdminLoginForm({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const t = dict.admin.login;
  const [state, action, pending] = useActionState(adminLogin, INITIAL);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="lang" value={lang} />
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-ink-700">{t.passcode}</span>
        <input
          name="passcode"
          type="password"
          required
          autoComplete="off"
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
        className="w-full rounded-pill bg-ink-900 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-ink-800 disabled:opacity-60"
      >
        {t.submit}
      </button>
    </form>
  );
}
