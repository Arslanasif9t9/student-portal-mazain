// supabase/functions/admin-create-student/index.ts
//
// NOT part of the original build guide's API list (Section 2 assumes
// students already exist from the current admin/attendance system).
// Added because the dev database only ships with one seed student —
// this lets you add more for testing without hand-writing SQL each time.
// If the real production system already has student creation, drop this
// function and point ManageStudentLogins' "Add new student" flow at that
// instead.
//
// POST /admin-create-student
// Input:  { name, roll_no, course?, department?, contact?, email?,
//            admission_date? }
// Output: { success, student: { id, name, roll_no, course, status } }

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
    const { name, roll_no, course, department, contact, email, admission_date } =
      await req.json();

    if (!name?.trim() || !roll_no?.trim()) {
      return jsonResponse({ error: "name and roll_no are required." }, 400);
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: student, error } = await supabase
      .from("students")
      .insert({
        name: name.trim(),
        roll_no: roll_no.trim(),
        course: course?.trim() || null,
        department: department?.trim() || null,
        contact: contact?.trim() || null,
        email: email?.trim() || null,
        admission_date: admission_date || null,
        status: "active",
      })
      .select("id, name, roll_no, course, status")
      .single();

    if (error || !student) {
      // Postgres unique_violation on roll_no.
      if (error?.code === "23505") {
        return jsonResponse({ error: "That roll number is already in use." }, 409);
      }
      console.error("admin-create-student: insert failed:", error);
      return jsonResponse({ error: "Could not create student." }, 500);
    }

    return jsonResponse({ success: true, student });
  } catch (err) {
    console.error("admin-create-student crashed:", err);
    return jsonResponse({ error: "Something went wrong. Try again." }, 500);
  }
});