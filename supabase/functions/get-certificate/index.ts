// supabase/functions/get-certificate/index.ts
//
// GET /get-certificate
// Input:  auth token (bearer)
// Output: { certificate_no, course_name, issue_date } or 404 if none issued
//
// Only ever returns a row where status = 'issued' (Section 10 — that
// status only gets set by admin-issue-certificate). A student with no
// issued certificate gets a clean 404, not an error.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { verifyStudentToken } from "../_shared/verifyToken.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  const auth = await verifyStudentToken(req);
  if (!auth) return jsonResponse({ error: "Unauthorized" }, 401);

  try {
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: certificate, error } = await supabase
      .from("certificates")
      .select("certificate_no, course_name, issue_date")
      .eq("student_id", auth.studentId)
      .eq("status", "issued")
      .order("issue_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("get-certificate: lookup failed:", error);
      return jsonResponse({ error: "Could not load certificate." }, 500);
    }

    if (!certificate) {
      return jsonResponse({ error: "No certificate issued yet." }, 404);
    }

    return jsonResponse(certificate);
  } catch (err) {
    console.error("get-certificate crashed:", err);
    return jsonResponse({ error: "Something went wrong. Try again." }, 500);
  }
});