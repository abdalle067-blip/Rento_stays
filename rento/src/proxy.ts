import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { defaultLocale, isLocale, locales } from "@/i18n/config";

const LOCALE_COOKIE = "rento_locale";
const BROKER_COOKIE = "rento_broker_id";
const ADMIN_COOKIE = "rento_admin";

// Public broker paths (no session required)
const BROKER_PUBLIC = new Set(["register", "agreement", "thank-you", "login"]);

function pickLocale(request: NextRequest): string {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (cookie && isLocale(cookie)) return cookie;
  const accept = request.headers.get("accept-language") ?? "";
  const preferred = accept
    .split(",")
    .map((part) => part.split(";")[0].trim().toLowerCase())
    .find((tag) => tag.startsWith("fr") || tag.startsWith("en"));
  if (preferred?.startsWith("fr")) return "fr";
  if (preferred?.startsWith("en")) return "en";
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1) Add locale prefix when missing.
  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (!hasLocale) {
    const locale = pickLocale(request);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // 2) Auth gates for /broker/* and /admin/*.
  const segments = pathname.split("/").filter(Boolean); // [lang, ...]
  const lang = segments[0];
  const section = segments[1];
  const sub = segments[2];

  if (section === "broker") {
    // Public sub-routes don't require a session
    if (!sub || BROKER_PUBLIC.has(sub)) return;
    const hasSession = Boolean(request.cookies.get(BROKER_COOKIE)?.value);
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = `/${lang}/broker/login`;
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  if (section === "admin") {
    if (sub === "login") return;
    const isAdmin = request.cookies.get(ADMIN_COOKIE)?.value === "1";
    if (!isAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = `/${lang}/admin/login`;
      url.search = "";
      return NextResponse.redirect(url);
    }
  }
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|uploads|.*\\..*).*)"],
};
