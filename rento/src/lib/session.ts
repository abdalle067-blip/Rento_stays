import "server-only";
import { cookies } from "next/headers";

const BROKER_COOKIE = "rento_broker_id";
const ADMIN_COOKIE = "rento_admin";
const ONE_YEAR = 60 * 60 * 24 * 365;

export const BROKER_COOKIE_NAME = BROKER_COOKIE;
export const ADMIN_COOKIE_NAME = ADMIN_COOKIE;

// Cookie reads — usable in Server Components.
export async function getBrokerId(): Promise<string | null> {
  const c = await cookies();
  return c.get(BROKER_COOKIE)?.value ?? null;
}

export async function isAdmin(): Promise<boolean> {
  const c = await cookies();
  return c.get(ADMIN_COOKIE)?.value === "1";
}

// Cookie writes — must be called from a Server Action or Route Handler.
export async function setBrokerSession(brokerId: string) {
  const c = await cookies();
  c.set(BROKER_COOKIE, brokerId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
}

export async function clearBrokerSession() {
  const c = await cookies();
  c.delete(BROKER_COOKIE);
}

export async function setAdminSession() {
  const c = await cookies();
  c.set(ADMIN_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12, // 12 hours
  });
}

export async function clearAdminSession() {
  const c = await cookies();
  c.delete(ADMIN_COOKIE);
}

// Normalise a phone number for matching — strip everything except digits and a leading +.
export function normalisePhone(input: string): string {
  const trimmed = input.trim();
  const plus = trimmed.startsWith("+") ? "+" : "";
  const digits = trimmed.replace(/\D+/g, "");
  return plus + digits;
}
