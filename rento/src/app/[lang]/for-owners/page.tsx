import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PageHero } from "@/components/PageHero";

export default async function ForOwnersPage({ params }: PageProps<"/[lang]/for-owners">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.owner.submit;
  const isFr = lang === "fr";

  const benefits = isFr
    ? [
        { title: "Sans frais à l'avance", body: "Nous prenons une commission uniquement à la signature du bail." },
        { title: "Locataires vérifiés", body: "Tous les visiteurs sont identifiés et confirmés par WhatsApp." },
        { title: "Annonce mise en valeur par l'IA", body: "Nos outils améliorent vos photos et rédigent une description en français et en anglais." },
        { title: "Négociation écrite", body: "Toutes les offres et contre-offres sont datées et conservées." },
      ]
    : [
        { title: "Zero upfront cost", body: "We only take a commission once the contract is signed." },
        { title: "Verified tenants", body: "Every visitor is identified and confirmed by WhatsApp." },
        { title: "AI-enhanced listing", body: "Our pipeline upgrades your photos and writes a description in both English and French." },
        { title: "Written negotiation", body: "Every offer and counter-offer is timestamped and stored." },
      ];

  return (
    <>
      <PageHero title={t.title} subtitle={t.subtitle} />
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {benefits.map((b) => (
            <div key={b.title} className="rounded-card border border-ink-100 bg-white p-6 shadow-soft">
              <div className="inline-grid h-9 w-9 place-items-center rounded-pill bg-gradient-to-br from-brand-500 to-violet-600 text-white">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink-900">{b.title}</h3>
              <p className="mt-2 text-sm text-ink-500">{b.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-card border border-dashed border-ink-200 bg-white p-10 text-center text-ink-500 shadow-soft">
          {isFr ? "Formulaire de soumission — bientôt disponible." : "Submission form — coming soon."}
        </div>
      </section>
    </>
  );
}
