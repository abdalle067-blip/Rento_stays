import type { Locale } from "@/i18n/config";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatPriceDJF(amount: number, locale: Locale): string {
  const formatter = new Intl.NumberFormat(locale === "fr" ? "fr-DJ" : "en-DJ", {
    maximumFractionDigits: 0,
  });
  return `${formatter.format(amount)} DJF`;
}

export function formatDate(date: string | Date, locale: Locale): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function tpl(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}
