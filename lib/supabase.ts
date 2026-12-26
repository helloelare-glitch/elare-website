import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * True only when real Supabase env vars are configured. When false the site
 * still renders (static catalogue fallback) instead of crashing at import
 * time, and DB-backed features show a clear "not configured" state.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key",
  {
    auth: {
      // PKCE keeps the OAuth/email-confirmation code exchange in the
      // browser, where /auth/complete can store the resulting session.
      flowType: "pkce",
      detectSessionInUrl: true,
      persistSession: true,
    },
  }
);
