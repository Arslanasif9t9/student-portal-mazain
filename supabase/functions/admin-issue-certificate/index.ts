// supabase/functions/admin-issue-certificate/index.ts
//
// POST /admin-issue-certificate
// Input:  { student_id, course_name, certificate_no, issue_date }
// Output: { success, certificate_id }
//
// Creates a certificates row with status = 'issued'. This is the ONLY
// action that makes a certificate appear/download on the student side
// (Section 10 — get-certificate only ever returns status = issued rows).

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { verifyAdminSession } from "../_shared/verifyToken.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  const admin = await verifyAdminSession(req);
  if (!admin) return jsonResponse({ error: "Unauthorized" }, 401);

  try {
    const { student_id, course_name, certificate_no, issue_date } = await req.json();

    if (!student_id || !course_name || !certificate_no || !issue_date) {
      return jsonResponse(
        { error: "student_id, course_name, certificate_no and issue_date are required." },
        400
      );
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("id")
      .eq("id", student_id)
      .maybeSingle();

    if (studentError || !student) {
      return jsonResponse({ error: "Student not found." }, 404);
    }

    const { data: inserted, error: insertError } = await supabase
      .from("certificates")
      .insert({
        student_id,
        course_name,
        certificate_no,
        issue_date,
        issued_by: admin.email ?? admin.adminId,
        status: "issued",
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      // Postgres unique_violation on certificate_no.
      if (insertError?.code === "23505") {
        return jsonResponse({ error: "That certificate number is already in use." }, 409);
      }
      console.error("admin-issue-certificate: insert failed:", insertError);
      return jsonResponse({ error: "Could not issue the certificate." }, 500);
    }

    return jsonResponse({ success: true, certificate_id: inserted.id });
  } catch (err) {
    console.error("admin-issue-certificate crashed:", err);
    return jsonResponse({ error: "Something went wrong. Try again." }, 500);
  }
});