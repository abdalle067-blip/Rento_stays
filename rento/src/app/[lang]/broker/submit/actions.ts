"use server";

import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { findBrokerById } from "@/lib/broker-storage";
import { getBrokerId } from "@/lib/session";
import { notifyAdmin, sendWhatsApp } from "@/lib/notifications";
import {
  createSubmission,
  savePropertyPhotos,
  updateSubmission,
  type BedroomsKey,
  type PropertyType,
} from "@/lib/listing-storage";
import { runPropertyPipeline } from "@/lib/ai/pipeline";

export type SubmitState = {
  ok: boolean;
  errorKey?:
    | "minPhotos"
    | "maxPhotos"
    | "missingLocation"
    | "missingType"
    | "missingBedrooms"
    | "missingRent"
    | "generic";
};

const VALID_TYPES: PropertyType[] = ["apartment", "villa", "studio", "room"];
const VALID_BR: BedroomsKey[] = ["studio", "1", "2", "3", "4+"];

function bedroomsFromKey(k: BedroomsKey): number {
  return k === "studio" ? 0 : k === "4+" ? 4 : Number(k);
}

export async function submitProperty(
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  const langRaw = String(formData.get("lang") ?? "en");
  const lang: Locale = isLocale(langRaw) ? langRaw : "en";

  const brokerId = await getBrokerId();
  if (!brokerId) redirect(`/${lang}/broker/login`);

  const broker = await findBrokerById(brokerId!);
  if (!broker) redirect(`/${lang}/broker/login`);

  const area = String(formData.get("area") ?? "");
  const propertyType = String(formData.get("propertyType") ?? "") as PropertyType;
  const bedroomsKey = String(formData.get("bedroomsKey") ?? "") as BedroomsKey;
  const priceMonthly = Number(String(formData.get("priceMonthly") ?? "").replace(/\D+/g, ""));
  const notes = String(formData.get("notes") ?? "").trim();
  const photos = formData
    .getAll("photos")
    .filter((v): v is File => v instanceof File && v.size > 0);

  if (photos.length < 3) return { ok: false, errorKey: "minPhotos" };
  if (photos.length > 20) return { ok: false, errorKey: "maxPhotos" };
  if (!area) return { ok: false, errorKey: "missingLocation" };
  if (!VALID_TYPES.includes(propertyType)) return { ok: false, errorKey: "missingType" };
  if (!VALID_BR.includes(bedroomsKey)) return { ok: false, errorKey: "missingBedrooms" };
  if (!priceMonthly || priceMonthly < 1000) return { ok: false, errorKey: "missingRent" };

  let submissionId: string | null = null;
  try {
    const submission = await createSubmission({
      brokerId: broker.id,
      area,
      propertyType,
      bedroomsKey,
      bedrooms: bedroomsFromKey(bedroomsKey),
      bathrooms: bedroomsKey === "studio" ? 1 : Math.max(1, bedroomsFromKey(bedroomsKey) - 1),
      priceMonthly,
      notes,
      rawPhotoCount: photos.length,
    });
    submissionId = submission.id;

    await updateSubmission(submission.id, { status: "processing" });
    const saved = await savePropertyPhotos(submission.id, photos);
    const ai = await runPropertyPipeline({ ...submission, status: "processing" }, saved);
    await updateSubmission(submission.id, { status: "pending_admin", ai });

    await sendWhatsApp("broker_application_received", broker.phone, {
      name: broker.fullName,
      message:
        lang === "fr"
          ? "Reçu ! Nous examinons votre soumission et vous notifierons sous 24 heures."
          : "Received! We are reviewing your submission and will notify you within 24 hours.",
    });
    await notifyAdmin(
      `New property submission from ${broker.fullName}`,
      `submission=${submission.id}\nbroker=${broker.id}\narea=${area}\ntype=${propertyType}\nbedrooms=${bedroomsKey}\nrent=${priceMonthly}\nphotos=${photos.length}\ndraft_score=${ai.draftScore}\nflags=${ai.flags.join("; ") || "none"}`,
    );
  } catch (err) {
    console.error("[broker:submit-property] failed", err);
    return { ok: false, errorKey: "generic" };
  }

  redirect(`/${lang}/broker/submit/done?id=${submissionId}`);
}
