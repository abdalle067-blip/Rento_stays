import "server-only";

import { isTwilioConfigured, sendTwilioWhatsApp, type WhatsAppTemplate } from "./twilio";

// Notifications dispatcher. When Twilio is fully configured, sends real
// WhatsApp messages. Otherwise falls back to a console.log stub so dev keeps
// working without external services.

export async function sendWhatsApp(
  template: WhatsAppTemplate,
  recipient: string,
  vars: Record<string, string>,
): Promise<void> {
  if (isTwilioConfigured()) {
    try {
      const { sid, status } = await sendTwilioWhatsApp(template, recipient, vars);
      console.log(`[whatsapp:twilio] → ${recipient} template=${template} sid=${sid} status=${status}`);
    } catch (err) {
      // Don't crash the calling Server Action just because a notification failed.
      // Log + surface to Sentry; the admin queue still gets the property.
      console.error(`[whatsapp:twilio] failed for ${recipient} template=${template}`, err);
    }
    return;
  }
  // Stub fallback
  console.log(
    `[whatsapp:stub] → ${recipient} template=${template} vars=${JSON.stringify(vars)}`,
  );
}

export async function notifyAdmin(subject: string, body: string): Promise<void> {
  // Phase 4 will send these to an admin email/Slack via Resend. For now, log.
  console.log(`[admin:stub] ${subject}\n${body}`);
}
