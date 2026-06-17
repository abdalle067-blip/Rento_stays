import "server-only";

// Stub for WhatsApp / admin notifications. Real implementation comes in Phase 7
// (BSP integration — Twilio or 360dialog). For now we log so the dev flow is visible.

type WhatsAppTemplate =
  | "broker_application_received"
  | "broker_admin_new_application"
  | "visit_requested"
  | "visit_confirmed"
  | "offer_received";

export async function sendWhatsApp(
  template: WhatsAppTemplate,
  recipient: string,
  vars: Record<string, string>,
): Promise<void> {
  console.log(
    `[whatsapp:stub] → ${recipient} template=${template} vars=${JSON.stringify(vars)}`,
  );
}

export async function notifyAdmin(subject: string, body: string): Promise<void> {
  console.log(`[admin:stub] ${subject}\n${body}`);
}
