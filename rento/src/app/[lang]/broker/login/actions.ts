"use server";

import { redirect } from "next/navigation";
import { findBrokerByPhone } from "@/lib/broker-storage";
import { isLocale, type Locale } from "@/i18n/config";
import { normalisePhone, setBrokerSession, clearBrokerSession } from "@/lib/session";

export type BrokerLoginState = { ok: boolean; error?: boolean };

export async function brokerLogin(
  _prev: BrokerLoginState,
  formData: FormData,
): Promise<BrokerLoginState> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";
  const phone = normalisePhone(String(formData.get("phone") ?? ""));
  if (!phone) return { ok: false, error: true };

  const broker = await findBrokerByPhone(phone);
  if (!broker) return { ok: false, error: true };

  await setBrokerSession(broker.id);
  redirect(`/${lang}/broker/dashboard`);
}

export async function brokerLogout(formData: FormData): Promise<void> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";
  await clearBrokerSession();
  redirect(`/${lang}`);
}
