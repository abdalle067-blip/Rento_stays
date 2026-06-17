# Rento — Supabase

Database schema, RLS, and Edge Functions for the Rento platform.

## Apply migrations

Once a Supabase project exists, link and push:

```powershell
npx --yes supabase@latest login
npx --yes supabase@latest link --project-ref <PROJECT_REF>
npx --yes supabase@latest db push
```

## What's here

- `migrations/20260616000000_initial_schema.sql` — full Phase 1 schema with RLS policies.
  - Enums, tables, indexes, RLS, and an `is_admin()` SECURITY DEFINER helper.
  - State machine for `properties.status` is documented at the top of the file.

## Coming next

- `functions/ai-verify/` — Edge Function that picks up `processing` properties and runs the Claude pipeline.
- `functions/whatsapp-webhook/` — inbound message handler from the BSP.
- Seed SQL for local dev (admin user, a few `live` listings, etc.).
