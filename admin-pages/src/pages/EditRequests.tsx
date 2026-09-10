import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface AdminEditRequest {
  id: string;
  student_id: string;
  field_name: string;
  old_value: string | null;
  new_value: string;
  status: "pending" | "approved" | "rejected";
  requested_at: string;
  students: { name: string; roll_no: string } | null;
}

export default function EditRequests() {
  const [requests, setRequests] = useState<AdminEditRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);

  async function loadRequests() {
    setError(null);
    const { data, error: fnError } = await supabase.functions.invoke<{ requests: AdminEditRequest[] }>(
      "admin-list-edit-requests",
      { body: {} }
    );

    if (fnError || !data) {
      setRequests([]);
      setError("Could not load edit requests right now.");
      return;
    }

    setRequests(data.requests ?? []);
  }

  useEffect(() => {
    loadRequests().finally(() => setIsLoading(false));
  }, []);

  async function handleReview(requestId: string, action: "approve" | "reject") {
    setActiveRequestId(requestId);
    setError(null);
    const { error: fnError } = await supabase.functions.invoke("admin-review-edit-request", {
      body: { request_id: requestId, action },
    });
    setActiveRequestId(null);

    if (fnError) {
      setError(`Could not ${action} this request.`);
      return;
    }

    await loadRequests();
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-bold text-brand-navy">Edit Requests</h1>
      <p className="mt-1 text-sm text-brand-muted">Review and process pending student profile edit requests.</p>

      {isLoading && (
        <div className="mt-6 rounded-xl2 border border-brand-border bg-white p-8 text-center text-sm text-brand-muted">
          Loading requests...
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-6 rounded-xl2 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error}
        </div>
      )}

      {!isLoading && !error && (
        <div className="mt-6 space-y-3">
          {requests.length === 0 ? (
            <div className="rounded-xl2 border border-brand-border bg-white p-6 text-sm text-brand-muted shadow-card">
              No pending edit requests.
            </div>
          ) : (
            requests.map((request) => (
              <div
                key={request.id}
                className="rounded-xl2 border border-brand-border bg-white p-4 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-brand-navy">
                      {request.students?.name ?? "Unknown student"} ({request.students?.roll_no ?? "-"})
                    </p>
                    <p className="mt-1 text-xs text-brand-muted">
                      Field: {prettyFieldName(request.field_name)} · Requested {formatDate(request.requested_at)}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                    Pending
                  </span>
                </div>

                <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <InfoCard label="Current value" value={request.old_value ?? "-"} />
                  <InfoCard label="Requested value" value={request.new_value} />
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleReview(request.id, "approve")}
                    disabled={activeRequestId === request.id}
                    className="rounded-lg bg-brand-gradient px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReview(request.id, "reject")}
                    disabled={activeRequestId === request.id}
                    className="rounded-lg border border-brand-border bg-white px-4 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-field disabled:opacity-60"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-brand-field px-3 py-2">
      <p className="text-xs text-brand-muted">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-brand-navy">{value}</p>
    </div>
  );
}

function prettyFieldName(fieldName: string): string {
  return fieldName
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString();
}
