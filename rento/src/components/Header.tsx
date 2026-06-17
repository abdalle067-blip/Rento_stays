import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LanguageToggle } from "./LanguageToggle";
import { Logo } from "./Logo";

type Props = {
  lang: Locale;
  dict: Dictionary;
};

export function Header({ lang, dict }: Props) {
  const nav = dict.common.nav;
  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href={`/${lang}`} className="flex items-center gap-2.5" aria-label={dict.common.brand}>
          <Logo size={32} />
          <span className="text-lg font-semibold tracking-tight text-ink-900">Rento</span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-pill bg-ink-50 p-1 text-sm font-medium text-ink-600 md:flex">
          <Link
            href={`/${lang}/listings?service=homes`}
            className="rounded-pill px-4 py-1.5 transition hover:bg-white hover:text-brand-700 hover:shadow-soft"
          >
            {nav.homes}
          </Link>
          <Link
            href={`/${lang}/listings?service=stays`}
            className="flex items-center gap-1.5 rounded-pill px-4 py-1.5 transition hover:bg-white hover:text-brand-700 hover:shadow-soft"
          >
            {nav.stays}
            <span className="rounded-full bg-violet-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-violet-700">
              Soon
            </span>
          </Link>
          <Link
            href={`/${lang}/how-it-works`}
            className="rounded-pill px-4 py-1.5 transition hover:bg-white hover:text-brand-700 hover:shadow-soft"
          >
            {nav.howItWorks}
          </Link>
          <Link
            href={`/${lang}/market-report`}
            className="rounded-pill px-4 py-1.5 transition hover:bg-white hover:text-brand-700 hover:shadow-soft"
          >
            {nav.marketReport}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle currentLocale={lang} />
          <Link
            href={`/${lang}/for-owners`}
            className="hidden rounded-pill bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 sm:inline-block"
          >
            {nav.listProperty}
          </Link>
        </div>
      </div>
    </header>
  );
}
