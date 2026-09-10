import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { verifyStudentToken } from "../_shared/verifyToken.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const auth = await verifyStudentToken(req);
  if (!auth) return jsonResponse({ error: "Unauthorized" }, 401);

  try {
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
    const { data, error } = await supabase
      .from("profile_edit_requests")
      .select("id, field_name, old_value, new_value, status, requested_at, reviewed_at")
      .eq("student_id", auth.studentId)
      .order("requested_at", { ascending: false });

    if (error) {
      console.error("get-edit-requests lookup failed:", error);
      return jsonResponse({ error: "Something went wrong. Try again." }, 500);
    }

    return jsonResponse({ requests: data ?? [] });
  } catch (err) {
    console.error("get-edit-requests crashed:", err);
    return jsonResponse({ error: "Something went wrong. Try again." }, 500);
  }
});
