import { NextResponse, type NextRequest } from "next/server";
import { verifyTwilioSignature } from "@/lib/twilio";

// Twilio inbound webhook. Handles two things:
//   1. Delivery status callbacks for outbound messages (MessageStatus param).
//   2. Inbound WhatsApp messages from users (Body param) — primarily STOP to
//      opt out of further notifications.

export async function POST(request: NextRequest) {
  const url = `${process.env.RENTO_SITE_URL ?? new URL(request.url).origin}/api/twilio/webhook`;
  const signature = request.headers.get("x-twilio-signature") ?? "";

  // Twilio posts form-encoded data
  const form = await request.formData();
  const params: Record<string, string> = {};
  for (const [k, v] of form.entries()) params[k] = String(v);

  const valid = await verifyTwilioSignature(signature, url, params);
  if (!valid) {
    return new NextResponse("invalid signature", { status: 403 });
  }

  // Delivery status callback (outbound message)
  if (params.MessageStatus && params.MessageSid) {
    console.log(
      `[twilio:status] sid=${params.MessageSid} status=${params.MessageStatus} to=${params.To}`,
    );
    // TODO once Phase 1 lands: update whatsapp_messages.status by bsp_message_id
    return new NextResponse("ok");
  }

  // Inbound WhatsApp message
  const from = params.From ?? "";
  const body = (params.Body ?? "").trim().toUpperCase();

  if (body === "STOP" || body === "UNSUBSCRIBE") {
    console.log(`[twilio:inbound] opt-out from ${from}`);
    // TODO once Phase 1 lands: set profiles.whatsapp_optout = true where phone matches
  } else {
    console.log(`[twilio:inbound] from=${from} body="${params.Body}"`);
    // Future: route into the support inbox / admin notifications.
  }

  return new NextResponse("ok");
}
