"use server";

import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { isAdmin } from "@/lib/session";
import { findBrokerById } from "@/lib/broker-storage";
import { getSubmission, updateSubmission } from "@/lib/listing-storage";
import { sendWhatsApp } from "@/lib/notifications";

async function ensureAdmin(lang: Locale) {
  if (!(await isAdmin())) redirect(`/${lang}/admin/login`);
}

export async function approveSubmission(formData: FormData): Promise<void> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";
  await ensureAdmin(lang);
  const id = String(formData.get("id") ?? "");
  const submission = await getSubmission(id);
  if (!submission) return redirect(`/${lang}/admin`);

  await updateSubmission(id, { status: "live", reviewedAt: new Date().toISOString() });
  const broker = await findBrokerById(submission.brokerId);
  if (broker) {
    await sendWhatsApp("broker_application_received", broker.phone, {
      name: broker.fullName,
      message:
        lang === "fr"
          ? `Votre bien à ${submission.area} est maintenant en ligne sur Rento ! Les clients peuvent réserver une visite. Nous vous prévenons dès qu'un client est intéressé.`
          : `Your property in ${submission.area} is now live on Rento! Clients can now find and book visits. We will notify you when someone is interested.`,
    });
  }
  redirect(`/${lang}/admin`);
}

export async function rejectSubmission(formData: FormData): Promise<void> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";
  await ensureAdmin(lang);
  const id = String(formData.get("id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const submission = await getSubmission(id);
  if (!submission) return redirect(`/${lang}/admin`);

  await updateSubmission(id, {
    status: "rejected",
    rejectionReason: reason || (lang === "fr" ? "Soumission refusée." : "Submission rejected."),
    reviewedAt: new Date().toISOString(),
  });
  const broker = await findBrokerById(submission.brokerId);
  if (broker) {
    await sendWhatsApp("broker_application_received", broker.phone, {
      name: broker.fullName,
      message: reason || (lang === "fr" ? "Soumission refusée." : "Submission rejected."),
    });
  }
  redirect(`/${lang}/admin`);
}

export async function requestChanges(formData: FormData): Promise<void> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";
  await ensureAdmin(lang);
  const id = String(formData.get("id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const submission = await getSubmission(id);
  if (!submission) return redirect(`/${lang}/admin`);

  await updateSubmission(id, {
    status: "needs_changes",
    rejectionReason: reason,
    reviewedAt: new Date().toISOString(),
  });
  const broker = await findBrokerById(submission.brokerId);
  if (broker && reason) {
    await sendWhatsApp("broker_application_received", broker.phone, {
      name: broker.fullName,
      message: reason,
    });
  }
  redirect(`/${lang}/admin`);
}
