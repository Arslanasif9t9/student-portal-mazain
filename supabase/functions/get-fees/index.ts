import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyStudentToken } from "../_shared/verifyToken.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const DUE_DAY_OF_MONTH = "10";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-student-authorization, x-client-info, apikey, content-type",
};

interface FeeRow {
  month: string;
  fee_amount: number;
  paid_amount: number;
  status: "paid" | "pending" | "partial";
  paid_date: string | null;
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

  try {
    const auth = await verifyStudentToken(req);
    if (!auth) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: historyRows, error: feesError } = await supabase
      .from("fees")
      .select("month, fee_amount, paid_amount, status, paid_date")
      .eq("student_id", auth.studentId)
      .order("month", { ascending: false });

    if (feesError) {
      console.error("get-fees lookup failed:", feesError);
      return new Response(JSON.stringify({ error: "Something went wrong. Try again." }), {
        status: 500,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const history = ((historyRows ?? []) as FeeRow[]).map((row) => ({
      month: row.month,
      fee_amount: Number(row.fee_amount) || 0,
      paid_amount: Number(row.paid_amount) || 0,
      status: row.status,
      paid_date: row.paid_date,
    }));

    const totals = history.reduce(
      (acc, row) => {
        const feeAmount = row.fee_amount;
        const paidAmount = row.paid_amount;
        const pendingForRow = Math.max(feeAmount - paidAmount, 0);
        return {
          total: acc.total + feeAmount,
          paid: acc.paid + paidAmount,
          pending: acc.pending + pendingForRow,
        };
      },
      { total: 0, paid: 0, pending: 0 }
    );

    const nextPending = [...history]
      .filter((row) => row.paid_amount < row.fee_amount)
      .sort((a, b) => a.month.localeCompare(b.month))[0];

    const dueDate = nextPending ? `${nextPending.month}-${DUE_DAY_OF_MONTH}` : null;

    let showAlert = false;
    if (dueDate && totals.pending > 0) {
      const dueTime = Date.parse(`${dueDate}T00:00:00Z`);
      const fiveDaysBeforeDue = dueTime - 5 * 24 * 60 * 60 * 1000;
      showAlert = Date.now() >= fiveDaysBeforeDue;
    }

    return new Response(
      JSON.stringify({
        history,
        total_amount: Number(totals.total.toFixed(2)),
        paid_amount: Number(totals.paid.toFixed(2)),
        pending_amount: Number(totals.pending.toFixed(2)),
        due_date: dueDate,
        show_alert: showAlert,
      }),
      { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("get-fees crashed:", err);
    return new Response(JSON.stringify({ error: "Something went wrong. Try again." }), {
      status: 500,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }
});
