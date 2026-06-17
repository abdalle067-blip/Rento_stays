# Rento — Djibouti's First Digital Property Rental Platform

> _Find Your Place._

Bilingual (EN/FR), mobile-first web platform that replaces Djibouti's informal broker system with verified listings, online visit bookings, in-platform negotiation, and zero broker fees for clients.

The full plan, decisions, and phased build order live at:
`C:\Users\User\.claude\plans\i-want-to-build-cuddly-gem.md`

## Repository layout

```
Rentohomes/
├── brand-assets/        Reference image + (later) logo files
├── rento/               Next.js 16 + TypeScript + Tailwind 4 web app
│   ├── src/
│   │   ├── app/[lang]/  Locale-scoped routes (en, fr)
│   │   ├── components/  Header, Footer, ListingCard, RentoScoreBadge, ...
│   │   ├── i18n/        Dictionary loader + en.json / fr.json
│   │   ├── lib/         Seed listings, formatters
│   │   └── proxy.ts     Locale redirect (Next 16's renamed middleware)
│   └── package.json
└── supabase/            Postgres schema + RLS (apply once project exists)
    └── migrations/
```

## What's built (Phase 1 foundation)

- Next.js 16 + TypeScript + Tailwind 4 with brand tokens (`#0A1628` navy, `#C9A84C` gold)
- Bilingual EN/FR routing with a locale-aware `proxy.ts`, per-locale `<html lang>` and OG meta
- Public surface: homepage, listings index with filters, listing detail with gallery + Rento Score breakdown + OpenStreetMap pin + visit-booking and offer forms (UI), How It Works (with Rento vs broker comparison), About, Contact, Market Report, Guarantee, For Owners, For Brokers
- Shared `Header` with EN/FR toggle, `Footer`, sticky `WhatsApp` floating button
- 6 seed listings across real Djibouti neighborhoods (Héron, Haramous, Plateau du Serpent, Quartier 7, Ambouli, Quartier 1)
- Full Supabase schema + RLS policies in `supabase/migrations/`

## Run locally

```powershell
cd C:\Users\User\Rentohomes\rento
npm run dev
```

Open http://localhost:3000 — the proxy will redirect to `/en` or `/fr` based on your `Accept-Language`.

## What's next (per the plan)

3. Booking + offers (real persistence with Supabase)
4. Owner + broker submission UX
5. AI verification pipeline (Anthropic Claude)
6. Admin dashboard
7. WhatsApp BSP integration
8. Rento Guarantee mechanics
9. Polish + launch

## Open items before next phase

- [ ] Supabase project + API keys + region (recommend `eu-central` — Frankfurt)
- [ ] Anthropic API key + spend cap
- [ ] Google Maps API key (currently using OpenStreetMap iframe as a free fallback)
- [ ] WhatsApp BSP account (Twilio recommended for MVP)
- [ ] Final logo + brand mark (`brand-assets/`)
- [ ] Domain (`rento.dj`?) + transactional email sender
