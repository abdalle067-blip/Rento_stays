import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Logo } from "./Logo";

type Props = {
  lang: Locale;
  dict: Dictionary;
};

export function Footer({ lang, dict }: Props) {
  const f = dict.common.footer;
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-ink-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo size={32} />
            <span className="text-lg font-semibold text-ink-900">Rento</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-ink-500">{dict.common.tagline}</p>
        </div>

        <nav className="text-sm">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400">{f.browse}</h3>
          <ul className="space-y-2">
            <li><Link href={`/${lang}/listings?service=homes`} className="text-ink-700 hover:text-brand-700">{dict.common.nav.homes}</Link></li>
            <li><Link href={`/${lang}/listings?service=stays`} className="text-ink-700 hover:text-brand-700">{dict.common.nav.stays}</Link></li>
            <li><Link href={`/${lang}/how-it-works`} className="text-ink-700 hover:text-brand-700">{dict.common.nav.howItWorks}</Link></li>
            <li><Link href={`/${lang}/market-report`} className="text-ink-700 hover:text-brand-700">{dict.common.nav.marketReport}</Link></li>
          </ul>
        </nav>

        <nav className="text-sm">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400">{f.partners}</h3>
          <ul className="space-y-2">
            <li><Link href={`/${lang}/for-owners`} className="text-ink-700 hover:text-brand-700">{f.forOwners}</Link></li>
            <li><Link href={`/${lang}/for-brokers`} className="text-ink-700 hover:text-brand-700">{f.forBrokers}</Link></li>
            <li><Link href={`/${lang}/broker/agreement`} className="text-ink-700 hover:text-brand-700">{lang === "fr" ? "Contrat partenaire" : "Partner agreement"}</Link></li>
          </ul>
        </nav>

        <nav className="text-sm">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400">{f.company}</h3>
          <ul className="space-y-2">
            <li><Link href={`/${lang}/about`} className="text-ink-700 hover:text-brand-700">{dict.common.nav.about}</Link></li>
            <li><Link href={`/${lang}/contact`} className="text-ink-700 hover:text-brand-700">{dict.common.nav.contact}</Link></li>
            <li><Link href={`/${lang}/guarantee`} className="text-ink-700 hover:text-brand-700">{f.guarantee}</Link></li>
            <li><Link href={`/${lang}/privacy`} className="text-ink-700 hover:text-brand-700">{f.privacy}</Link></li>
            <li><Link href={`/${lang}/terms`} className="text-ink-700 hover:text-brand-700">{f.terms}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-ink-100">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-ink-400 sm:px-6 lg:px-8">
          © {year} Rento — {f.rights}
        </div>
      </div>
    </footer>
  );
}
