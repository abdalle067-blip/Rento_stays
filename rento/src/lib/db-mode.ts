import "server-only";

// Master switch for the storage layer. Once Supabase migrations are applied
// and you flip RENTO_USE_SUPABASE=true, every storage helper reads/writes via
// Supabase instead of .local/*.json. Until then, dev keeps using file storage
// so nothing breaks.
//
// The Supabase URL + service role key must also be present, otherwise we fall
// back to the file path with a warning.

let warned = false;

export function shouldUseSupabase(): boolean {
  const flag = process.env.RENTO_USE_SUPABASE === "true";
  if (!flag) return false;

  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!hasUrl || !hasKey) {
    if (!warned) {
      warned = true;
      console.warn(
        "[db-mode] RENTO_USE_SUPABASE=true but Supabase env vars are missing — falling back to file storage.",
      );
    }
    return false;
  }
  return true;
}
