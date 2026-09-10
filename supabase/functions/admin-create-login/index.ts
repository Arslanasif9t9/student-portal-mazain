// supabase/functions/admin-create-login/index.ts
//
// POST /admin-create-login
// Input:  { student_id, username, password }
// Output: { success, username }
//
// Creates a student_credentials row, or resets one if the student already
// has a login (Section 10 — "Also allows resetting a forgotten password").

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { hashSync, genSaltSync } from "https://deno.land/x/bcrypt@v0.4.1/mod.ts";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { verifyAdminSession } from "../_shared/verifyToken.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  // Must come before the admin check — a CORS preflight never carries an
  // Authorization header (see _shared/cors.ts).
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  const admin = await verifyAdminSession(req);
  if (!admin) return jsonResponse({ error: "Unauthorized" }, 401);

  try {
    const { student_id, username, password } = await req.json();

    if (!student_id || !username || !password) {
      return jsonResponse({ error: "student_id, username and password are required." }, 400);
    }
    if (String(password).length < 6) {
      return jsonResponse({ error: "Password must be at least 6 characters." }, 400);
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // Confirm the student actually exists before creating a login for them.
    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("id")
      .eq("id", student_id)
      .maybeSingle();

    if (studentError || !student) {
      return jsonResponse({ error: "Student not found." }, 404);
    }

    // hashSync (not the async hash) — the async version needs Web Workers,
    // which the Edge Runtime doesn't support (the same issue student-login
    // hit with compare vs compareSync).
    const passwordHash = hashSync(password, genSaltSync(10));

    // upsert on student_id: first login creates the row, a second call
    // for the same student resets username+password (Section 10).
    const { error: upsertError } = await supabase
      .from("student_credentials")
      .upsert(
        { student_id, username, password_hash: passwordHash },
        { onConflict: "student_id" }
      );

    if (upsertError) {
      // Postgres unique_violation on the `username` column.
      if (upsertError.code === "23505") {
        return jsonResponse({ error: "That username is already taken." }, 409);
      }
      console.error("admin-create-login: upsert failed:", upsertError);
      return jsonResponse({ error: "Could not save the login." }, 500);
    }

    return jsonResponse({ success: true, username });
  } catch (err) {
    console.error("admin-create-login crashed:", err);
    return jsonResponse({ error: "Something went wrong. Try again." }, 500);
  }
});