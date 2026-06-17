import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { isLocale, type Locale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloatingButton } from "@/components/WhatsAppFloatingButton";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  const title = `${dict.common.brand} — ${dict.common.tagline}`;
  const description =
    lang === "fr"
      ? "La première plateforme immobilière numérique de Djibouti. Locations vérifiées, visites réservables en ligne, négociation transparente, aucun frais d'agence pour les clients."
      : "Djibouti's first digital property rental platform. Verified listings, online visit bookings, transparent negotiation, zero broker fees for clients.";
  return {
    title: {
      default: title,
      template: `%s — ${dict.common.brand}`,
    },
    description,
    alternates: {
      languages: {
        en: "/en",
        fr: "/fr",
      },
    },
    openGraph: {
      title,
      description,
      locale: lang === "fr" ? "fr_DJ" : "en_DJ",
      type: "website",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);

  return (
    <html lang={lang} className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-svh flex-col bg-background text-ink-900">
        <Header lang={lang as Locale} dict={dict} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang as Locale} dict={dict} />
        <WhatsAppFloatingButton dict={dict} />
      </body>
    </html>
  );
}
