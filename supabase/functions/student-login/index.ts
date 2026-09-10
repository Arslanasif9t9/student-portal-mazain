import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { compareSync } from "https://deno.land/x/bcrypt@v0.4.1/mod.ts";
import { create as createJwt, getNumericDate } from "https://deno.land/x/djwt@v3.0.2/mod.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
// A dedicated secret for signing student session tokens — set this in the
// Supabase project's Edge Function secrets, separate from anything else.
const SESSION_JWT_SECRET = Deno.env.get("STUDENT_SESSION_JWT_SECRET")!;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function getSigningKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SESSION_JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  const GENERIC_ERROR = { error: "Incorrect username or password." };

  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return new Response(JSON.stringify(GENERIC_ERROR), {
        status: 400,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: credentials, error: credError } = await supabase
      .from("student_credentials")
      .select("student_id, password_hash, students(name, status)")
      .eq("username", username)
      .maybeSingle();

    // Same generic error whether the username doesn't exist or the
    // password is wrong — never reveal which one (Section 11).
    if (credError || !credentials) {
      return new Response(JSON.stringify(GENERIC_ERROR), {
        status: 401,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    let passwordMatches = false;
    try {
      // compareSync (not the async compare) — the async version spins up a
      // Web Worker internally, and Supabase's Edge Runtime doesn't support
      // Worker at all, which was silently crashing every login attempt.
      passwordMatches = compareSync(password, credentials.password_hash);
    } catch (hashErr) {
      // A malformed/placeholder hash in the DB should never surface as a
      // 500 — log it for us to fix, but tell the caller the same generic
      // 401 as any other wrong-credentials case.
      console.error("bcrypt compare failed — check password_hash for this user:", hashErr);
    }
    if (!passwordMatches) {
      return new Response(JSON.stringify(GENERIC_ERROR), {
        status: 401,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    // deno-lint-ignore no-explicit-any
    const student = (credentials as any).students;
    if (student?.status === "dropped") {
      return new Response(JSON.stringify({ error: "This account is inactive." }), {
        status: 403,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const key = await getSigningKey();
    const token = await createJwt(
      { alg: "HS256", typ: "JWT" },
      {
        sub: credentials.student_id,
        role: "student",
        exp: getNumericDate(60 * 60 * 12), // 12h server-side expiry; the
        // client-side idle timer (Section 18) logs the student out sooner.
      },
      key
    );

    return new Response(
      JSON.stringify({
        token,
        student_id: credentials.student_id,
        name: student?.name ?? "",
      }),
      { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  } catch (err) {
    // Logged so it's visible in `supabase functions logs student-login`
    // instead of only showing up as an opaque 500 in the browser.
    console.error("student-login crashed:", err);
    return new Response(JSON.stringify({ error: "Something went wrong. Try again." }), {
      status: 500,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }
});