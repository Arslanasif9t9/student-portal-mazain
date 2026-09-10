import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyStudentToken } from "../_shared/verifyToken.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-student-authorization, x-client-info, apikey, content-type",
};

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
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  try {
    const auth = await verifyStudentToken(req);
    if (!auth) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const fieldName = typeof body?.field_name === "string" ? body.field_name.trim() : "";
    const newValue = typeof body?.new_value === "string" ? body.new_value.trim() : "";

    if (!fieldName || !newValue) {
      return new Response(JSON.stringify({ error: "field_name and new_value are required." }), {
        status: 400,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    if (!EDITABLE_FIELDS.includes(fieldName as (typeof EDITABLE_FIELDS)[number])) {
      return new Response(JSON.stringify({ error: "This field cannot be edited." }), {
        status: 400,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: currentStudent, error: studentError } = await supabase
      .from("students")
      .select(fieldName)
      .eq("id", auth.studentId)
      .maybeSingle();

    if (studentError || !currentStudent) {
      return new Response(JSON.stringify({ error: "Student not found." }), {
        status: 404,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const currentValue = currentStudent[fieldName as keyof typeof currentStudent];
    const oldValue = currentValue == null ? null : String(currentValue);

    if (oldValue === newValue) {
      return new Response(JSON.stringify({ error: "New value must be different from current value." }), {
        status: 400,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const { data: pendingRequest, error: pendingError } = await supabase
      .from("profile_edit_requests")
      .select("id")
      .eq("student_id", auth.studentId)
      .eq("field_name", fieldName)
      .eq("status", "pending")
      .maybeSingle();

    if (pendingError) {
      console.error("request-profile-edit pending check failed:", pendingError);
      return new Response(JSON.stringify({ error: "Something went wrong. Try again." }), {
        status: 500,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    if (pendingRequest) {
      return new Response(JSON.stringify({ error: "A pending request already exists for this field." }), {
        status: 409,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const { error: insertError } = await supabase.from("profile_edit_requests").insert({
      student_id: auth.studentId,
      field_name: fieldName,
      old_value: oldValue,
      new_value: newValue,
      status: "pending",
    });

    if (insertError) {
      console.error("request-profile-edit insert failed:", insertError);
      return new Response(JSON.stringify({ error: "Something went wrong. Try again." }), {
        status: 500,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ message: "Profile edit request submitted." }), {
      status: 201,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("request-profile-edit crashed:", err);
    return new Response(JSON.stringify({ error: "Something went wrong. Try again." }), {
      status: 500,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }
});
