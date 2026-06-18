# Rento — Backend Provisioning Checklist

Before I can wire any real backend services, you need to provision them and give me the keys. Work the **Critical path** first — those unblock Phase 1. The rest can run in parallel.

> Plan reference: [i-want-to-build-cuddly-gem.md](../.claude/plans/i-want-to-build-cuddly-gem.md)

---

## Critical path (unblocks Phase 1 — Supabase wiring)

### 1. Supabase project — ~5 minutes

1. Go to https://supabase.com/dashboard → **New project**.
2. Pick:
   - Name: `rento`
   - Region: **Frankfurt (eu-central-1)** — lowest latency to Djibouti
   - DB password: generate strong, save in your password manager
   - Pricing: **Free** for now
3. Wait ~2 minutes for provisioning.
4. Project Settings → **API**:
   - Copy `Project URL` → that's `NEXT_PUBLIC_SUPABASE_URL`
   - Copy `anon public` key → that's `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Copy `service_role secret` key → that's `SUPABASE_SERVICE_ROLE_KEY` (keep secret!)
5. Project Settings → **API → JWT Settings**:
   - Copy `JWT Secret` → that's `SUPABASE_JWT_SECRET`
6. Project Settings → **Database → Connection string → URI**:
   - Copy the connection string — needed if I run migrations via `psql` instead of the CLI.

**Reply with**: project URL, anon key, service_role key, and JWT secret. I'll add them to `.env.local` and apply the migrations.

### 2. Bootstrap admin email — instant

Pick the email address you'll use for the seed admin login (magic-link auth). Doesn't need a separate inbox — your normal email works.

**Reply with**: the admin email address.

---

## Should start now — runs in parallel (longer lead times)

### 3. Twilio WhatsApp Business — 2–7 days for Meta approval (start IMMEDIATELY)

1. Sign up at https://twilio.com (free trial credits).
2. **Console → Phone Numbers → Buy a number** — pick any US or international number with WhatsApp capability (cheapest: US local, ~$1.15/mo).
3. **Messaging → Senders → WhatsApp senders → Create new sender**:
   - Provide business profile: legal entity name (Rento or your registered entity), address, contact email, website (`rento.dj` or whatever's planned).
   - Display name: `Rento`
   - Wait for Meta approval — usually 2–3 business days; can take up to 7.
4. **While waiting**, draft the 5 message templates from the plan. In the Twilio Console go to **Content → Content Template Builder → New template**:
   - `rento_broker_app_received` — body: "Welcome to Rento. Your application is being reviewed. We will contact you within 24 hours. — Rento Team"
   - `rento_broker_property_received` — body: "Received! We are reviewing your submission and will notify you within 24 hours."
   - `rento_broker_property_live` — body: "Your property in {{1}} is now live on Rento! Clients can now find and book visits."
   - `rento_broker_property_rejected` — body: "{{1}}" (free-form admin reason)
   - `rento_visit_requested` — body: "A client wants to visit {{1}} on {{2}}. Confirm in your dashboard within 24h."
5. Each template needs Meta approval too (~1 day each, runs in parallel with sender approval).

**Reply once approved**: Account SID, Auth Token, WhatsApp `From` number, and the 5 Content Template SIDs (one per approved template).

### 4. Anthropic Claude API — ~5 minutes

1. Sign up at https://console.anthropic.com.
2. **Billing → Credit limit → Set spending limit** to **$50/month** (we'll bump later when traffic justifies).
3. **API Keys → Create key** named `rento-prod`.
4. Save the key — it's shown only once.

**Reply with**: the API key (`sk-ant-...`).

### 5. Google Cloud (Maps) — ~10 minutes, needs billing

1. https://console.cloud.google.com → create project `rento`.
2. Enable billing (free tier covers 28k map loads/month).
3. **APIs & Services → Library → enable**:
   - Maps JavaScript API
   - Geocoding API
   - Places API (autocomplete for the area picker)
4. **Credentials → Create API key** (browser key):
   - Application restrictions: HTTP referrers → `http://localhost:3000/*` and `https://*.rento.dj/*`
   - API restrictions: the 3 APIs above
5. Optionally a second key (server-side) for Geocoding, IP-restricted to Vercel egress later.

**Reply with**: both API keys.

### 6. Vercel — ~3 minutes

1. https://vercel.com — sign in with GitHub.
2. **Add New → Project → Import** `abdalle067-blip/Rento_stays`.
3. Framework preset: **Next.js**.
4. **Root Directory**: `rento` (since the Next app sits in a subfolder).
5. Deploy will fail until env vars are set — that's expected.

**Reply with**: "Vercel project created" once it's there. I'll set the env vars and trigger the deploy.

### 7. Sentry — ~3 minutes

1. https://sentry.io → free plan → create project `rento` (Platform: Next.js).
2. Copy the DSN.
3. **Settings → Auth tokens → Create token** with `project:releases` + `org:read` scopes for the Sentry CLI used by the Next.js plugin.

**Reply with**: DSN, auth token, org slug, project slug.

### 8. Domain — when ready

1. Confirm you own `rento.dj`. If not, register at any registrar that supports `.dj`.
2. For email (`noreply@rento.dj`): sign up at https://resend.com (3000 free emails/month) or Postmark. Add MX/DKIM records to your DNS.
3. DNS to Vercel happens at cutover — Phase 4. Not blocking now.

**Reply once ready**: registered? DNS provider? email provider chosen?

---

## What I'll do once you reply with the Supabase critical-path items

The moment you give me Supabase URL + keys + admin email, I'll:

1. Add them to `.env.local` (not committed — already gitignored).
2. Apply both migrations to the project (`20260616000000_initial_schema.sql` + the new alignment migration).
3. Set the bootstrap admin email as a Postgres setting so the admin profile gets seeded.
4. Swap the bodies of `src/lib/broker-storage.ts` + `src/lib/listing-storage.ts` + `src/lib/session.ts` to use Supabase — UI doesn't change.
5. Migrate any existing `.local/*.json` test data into the real database (optional — usually we just start fresh).
6. Verify locally: register a broker, submit a property, admin approve, listing appears.
7. Push to GitHub → Vercel preview deploys.
8. Walk you through testing the preview URL.

Estimated active build time on my side: 3–5 hours of work once unblocked.

---

## Quick keys handoff template

When you have the values, paste them in this format and I'll handle the rest:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_JWT_SECRET=
RENTO_ADMIN_EMAIL=
```

The other keys (Twilio, Anthropic, Google Maps, Sentry) can come later — they unblock Phase 2/3/4.
