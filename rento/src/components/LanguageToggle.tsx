"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { type Locale, locales, otherLocale } from "@/i18n/config";

const LOCALE_COOKIE = "rento_locale";

type Props = {
  currentLocale: Locale;
};

export function LanguageToggle({ currentLocale }: Props) {
  const pathname = usePathname() ?? `/${currentLocale}`;
  const search = useSearchParams();
  const target = otherLocale(currentLocale);

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 0 && (locales as readonly string[]).includes(segments[0])) {
    segments[0] = target;
  } else {
    segments.unshift(target);
  }
  const newPath = "/" + segments.join("/");
  const qs = search?.toString();
  const href = qs ? `${newPath}?${qs}` : newPath;

  const handleClick = () => {
    if (typeof document !== "undefined") {
      const oneYear = 60 * 60 * 24 * 365;
      document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=${oneYear}; SameSite=Lax`;
    }
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className="inline-flex items-center gap-1 rounded-pill border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-ink-600 transition hover:border-brand-500 hover:text-brand-700"
      aria-label={target === "fr" ? "Passer en français" : "Switch to English"}
    >
      {target.toUpperCase()}
    </Link>
  );
}
