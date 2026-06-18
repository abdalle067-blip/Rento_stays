"use server";

import { redirect } from "next/navigation";
import { saveBrokerSubmission, saveIdUpload } from "@/lib/broker-storage";
import { notifyAdmin, sendWhatsApp } from "@/lib/notifications";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, type Locale } from "@/i18n/config";
import { setBrokerSession } from "@/lib/session";

export type BrokerFormState = {
  ok: boolean;
  errorKey?:
    | "missingFullName"
    | "missingPhone"
    | "missingArea"
    | "missingId"
    | "missingConsent"
    | "generic";
};

const phoneOk = (p: string) => /^\+?\d[\d\s().-]{7,}$/.test(p.trim());

export async function submitBrokerApplication(
  prevState: BrokerFormState,
  formData: FormData,
): Promise<BrokerFormState> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";

  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const area = String(formData.get("area") ?? "").trim();
  const propertiesCount = String(formData.get("propertiesCount") ?? "").trim();
  const consent = formData.get("agreementConsent") === "on";
  const idFile = formData.get("idFile");

  if (!fullName) return { ok: false, errorKey: "missingFullName" };
  if (!phone || !phoneOk(phone)) return { ok: false, errorKey: "missingPhone" };
  if (!area) return { ok: false, errorKey: "missingArea" };
  if (!(idFile instanceof File) || idFile.size === 0) return { ok: false, errorKey: "missingId" };
  if (!consent) return { ok: false, errorKey: "missingConsent" };

  try {
    const saved = await saveIdUpload(idFile);
    const submission = await saveBrokerSubmission({
      preferredLang: lang,
      fullName,
      phone,
      area,
      propertiesCount: propertiesCount || "starting",
      idFilePath: saved.storagePath,
      idFileName: saved.fileName,
      idMimeType: idFile.type,
      agreementAcceptedAt: new Date().toISOString(),
    });

    const dict = await getDictionary(lang);
    const welcome = dict.broker.thankYou.body;

    await sendWhatsApp("broker_application_received", phone, {
      name: fullName,
      message:
        lang === "fr"
          ? "Bienvenue chez Rento. Votre candidature est en cours de vérification. Nous vous contactons sous 24 heures. — L'équipe Rento"
          : "Welcome to Rento. Your application is being reviewed. We will contact you within 24 hours. — Rento Team",
    });

    await notifyAdmin(
      `New broker application: ${fullName}`,
      `id=${submission.id}\nphone=${phone}\narea=${area}\nproperties=${propertiesCount}\nlang=${lang}\nid_file=${saved.fileName}\nwelcome=${welcome.slice(0, 60)}...`,
    );

    // Auto-login: drop a session cookie so they land on their dashboard.
    await setBrokerSession(submission.id);
  } catch (err) {
    console.error("[broker:submit] failed", err);
    return { ok: false, errorKey: "generic" };
  }

  redirect(`/${lang}/broker/thank-you`);
}
