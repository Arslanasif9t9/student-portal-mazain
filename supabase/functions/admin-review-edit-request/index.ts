import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { verifyAdminSession } from "../_shared/verifyToken.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const EDITABLE_FIELDS = [
  "name",
  "contact",
  "email",
  "department",
  "course",
  "admission_date",
  "photo_url",
] as const;

serve(async (req) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const admin = await verifyAdminSession(req);
  if (!admin) return jsonResponse({ error: "Unauthorized" }, 401);

  try {
    const { request_id, action } = await req.json();
    if (!request_id || (action !== "approve" && action !== "reject")) {
      return jsonResponse({ error: "request_id and action (approve/reject) are required." }, 400);
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
    const { data: requestRow, error: requestError } = await supabase
      .from("profile_edit_requests")
      .select("id, student_id, field_name, new_value, status")
      .eq("id", request_id)
      .maybeSingle();

    if (requestError || !requestRow) {
      return jsonResponse({ error: "Edit request not found." }, 404);
    }
    if (requestRow.status !== "pending") {
      return jsonResponse({ error: "This request is already reviewed." }, 409);
    }
    if (!EDITABLE_FIELDS.includes(requestRow.field_name as (typeof EDITABLE_FIELDS)[number])) {
      return jsonResponse({ error: "Invalid request field." }, 400);
    }

    if (action === "approve") {
      const updatePayload: Record<string, string> = {
        [requestRow.field_name]: requestRow.new_value,
      };
      const { error: profileUpdateError } = await supabase
        .from("students")
        .update(updatePayload)
        .eq("id", requestRow.student_id);

      if (profileUpdateError) {
        console.error("admin-review-edit-request student update failed:", profileUpdateError);
        return jsonResponse({ error: "Could not apply profile update." }, 500);
      }
    }

    const status = action === "approve" ? "approved" : "rejected";
    const { error: requestUpdateError } = await supabase
      .from("profile_edit_requests")
      .update({ status, reviewed_at: new Date().toISOString() })
      .eq("id", requestRow.id);

    if (requestUpdateError) {
      console.error("admin-review-edit-request request status update failed:", requestUpdateError);
      return jsonResponse({ error: "Could not finalize the review." }, 500);
    }

    return jsonResponse({ success: true, status });
  } catch (err) {
    console.error("admin-review-edit-request crashed:", err);
    return jsonResponse({ error: "Something went wrong. Try again." }, 500);
  }
});
