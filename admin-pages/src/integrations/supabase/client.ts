import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill in your dev project values."
  );
}

// Unlike student-app, this uses Supabase Auth directly (persistSession
// stays on, the default) — admins sign in with a real email/password via
// supabase.auth.signInWithPassword(). supabase.functions.invoke()
// automatically attaches that session's token as the Authorization header,
// so admin Edge Function calls don't need a manual header like the
// student side's custom JWT does.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
