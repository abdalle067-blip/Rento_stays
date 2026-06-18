import "server-only";

// Thin Twilio adapter. Imports the SDK lazily so the dev server doesn't
// pull in `twilio` until a notification actually needs to go out.

export type WhatsAppTemplate =
  | "broker_application_received"
  | "broker_property_received"
  | "broker_property_live"
  | "broker_property_rejected"
  | "visit_requested"
  | "visit_confirmed";

const TEMPLATE_SIDS: Record<WhatsAppTemplate, string | undefined> = {
  broker_application_received: process.env.TWILIO_TEMPLATE_BROKER_APP_RECEIVED,
  broker_property_received: process.env.TWILIO_TEMPLATE_BROKER_PROPERTY_RECEIVED,
  broker_property_live: process.env.TWILIO_TEMPLATE_BROKER_PROPERTY_LIVE,
  broker_property_rejected: process.env.TWILIO_TEMPLATE_BROKER_PROPERTY_REJECTED,
  visit_requested: process.env.TWILIO_TEMPLATE_VISIT_REQUESTED,
  visit_confirmed: process.env.TWILIO_TEMPLATE_VISIT_CONFIRMED,
};

export function isTwilioConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_WHATSAPP_FROM,
  );
}

export type SendResult = {
  sid: string;
  status: string;
};

// Real Twilio call. Throws if not configured — callers should guard with
// isTwilioConfigured() first, or use dispatchWhatsApp() in notifications.ts
// which falls back to logging.
export async function sendTwilioWhatsApp(
  template: WhatsAppTemplate,
  to: string, // e.g. "+253770000000"
  variables: Record<string, string>,
): Promise<SendResult> {
  if (!isTwilioConfigured()) {
    throw new Error("Twilio is not configured — set TWILIO_* env vars");
  }
  const contentSid = TEMPLATE_SIDS[template];
  if (!contentSid) {
    throw new Error(`No Twilio Content SID configured for template "${template}"`);
  }

  // Lazy-load so the package only resolves when actually needed.
  const twilio = (await import("twilio")).default;
  const client = twilio(
    process.env.TWILIO_ACCOUNT_SID!,
    process.env.TWILIO_AUTH_TOKEN!,
  );

  // Twilio's WhatsApp recipients use the "whatsapp:+253..." prefix.
  const toFormatted = to.startsWith("whatsapp:") ? to : `whatsapp:${normalizePhone(to)}`;
  const message = await client.messages.create({
    from: process.env.TWILIO_WHATSAPP_FROM!,
    to: toFormatted,
    contentSid,
    contentVariables: JSON.stringify(variables),
  });

  return { sid: message.sid, status: message.status };
}

function normalizePhone(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.startsWith("+")) return trimmed;
  return "+" + trimmed.replace(/\D+/g, "");
}

// Used by the webhook to verify the incoming request really came from Twilio.
export async function verifyTwilioSignature(
  signature: string,
  url: string,
  params: Record<string, string>,
): Promise<boolean> {
  if (!process.env.TWILIO_AUTH_TOKEN) return false;
  const twilio = (await import("twilio")).default;
  return twilio.validateRequest(process.env.TWILIO_AUTH_TOKEN, signature, url, params);
}
