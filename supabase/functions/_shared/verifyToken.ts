// supabase/functions/_shared/verifyToken.ts
//
// Import from every function other than student-login.
// verifyStudentToken() enforces Section 9's rule: every student endpoint
// must check the token and only ever return that student's own data.
// verifyAdminSession() backs the equivalent rule in Section 10 for
// admin-only endpoints — it validates a real Supabase Auth session
// (the admin signs in via supabase.auth.signInWithPassword on the
// existing admin system / admin-pages, NOT the custom student token).

import { verify, type Payload } from "https://deno.land/x/djwt@v3.0.2/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const SESSION_JWT_SECRET = Deno.env.get("STUDENT_SESSION_JWT_SECRET")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

async function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SESSION_JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function verifyStudentToken(req: Request): Promise<{ studentId: string } | null> {
  const authHeader =
    req.headers.get("x-student-authorization") ?? req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.slice("Bearer ".length);
  try {
    const key = await getKey();
    const payload: Payload = await verify(token, key);
    if (payload.role !== "student" || typeof payload.sub !== "string") return null;
    return { studentId: payload.sub };
  } catch {
    return null;
  }
}

export interface AdminSession {
  adminId: string;
  email: string | null;
}

// Validates a real Supabase Auth JWT (the admin's normal login session —
// see AdminLogin.tsx / useAdminAuth.ts). Any signed-in user in this
// project counts as admin for now, since there's no separate roles table
// in the schema yet. If/when the merged production admin system has a
// staff/roles table, tighten this to also check that.
export async function verifyAdminSession(req: Request): Promise<AdminSession | null> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const jwt = authHeader.slice("Bearer ".length);

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data, error } = await supabase.auth.getUser(jwt);
    if (error || !data?.user) return null;
    return { adminId: data.user.id, email: data.user.email ?? null };
  } catch {
    return null;
  }
}