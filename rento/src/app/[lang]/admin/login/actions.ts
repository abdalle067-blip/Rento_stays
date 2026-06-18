"use server";

import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { clearAdminSession, setAdminSession } from "@/lib/session";

const FALLBACK_PASSCODE = "rento-admin-2026";

export type AdminLoginState = { ok: boolean; error?: boolean };

export async function adminLogin(
  _prev: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";
  const passcode = String(formData.get("passcode") ?? "").trim();
  const expected = process.env.RENTO_ADMIN_PASSCODE || FALLBACK_PASSCODE;
  if (passcode !== expected) return { ok: false, error: true };
  await setAdminSession();
  redirect(`/${lang}/admin`);
}

export async function adminLogout(formData: FormData): Promise<void> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";
  await clearAdminSession();
  redirect(`/${lang}/admin/login`);
}
