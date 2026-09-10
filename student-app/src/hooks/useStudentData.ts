import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { EditRequest, StudentProfile } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/useAuth";

const DEFAULT_GUIDE = [
  "Sign out and log in again so a fresh student token is stored.",
  "Make sure get-profile is deployed and SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY secrets are set.",
  "If you see \"Could not establish connection. Receiving end does not exist\", that is usually a browser extension message; disable the extension and reload.",
];

export type EditableField =
  | "name"
  | "contact"
  | "email"
  | "department"
  | "course"
  | "admission_date"
  | "photo_url";

interface StudentDataState {
  profile: StudentProfile | null;
  editRequests: EditRequest[];
  isLoading: boolean;
  error: string | null;
  guide: string[];
  submitEditRequest: (fieldName: EditableField, newValue: string) => Promise<{ error: string | null }>;
  latestStatusByField: Partial<Record<EditableField, EditRequest["status"]>>;
}

function extractInvokeErrorMessage(err: unknown): string | null {
  if (typeof err === "object" && err !== null && "message" in err) {
    const message = (err as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  return null;
}

export function useStudentData(): StudentDataState {
  const { session } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [editRequests, setEditRequests] = useState<EditRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guide, setGuide] = useState<string[]>([]);

  useEffect(() => {
    if (!session?.token) {
      setProfile(null);
      setEditRequests([]);
      setIsLoading(false);
      setError(null);
      setGuide([]);
      return;
    }
    const token = session.token;

    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      setError(null);
      setGuide([]);

      try {
        const authHeaders = { "x-student-authorization": "Bearer " + token };
        const [profileRes, requestsRes] = await Promise.all([
          supabase.functions.invoke<StudentProfile>("get-profile", {
            body: {},
            headers: authHeaders,
          }),
          supabase.functions.invoke<{ requests: EditRequest[] }>("get-edit-requests", {
            body: {},
            headers: authHeaders,
          }),
        ]);

        if (cancelled) return;

        if (profileRes.error || !profileRes.data) {
          console.error("get-profile returned an error:", profileRes.error);
          setProfile(null);
          setEditRequests([]);
          setError("Could not load profile right now.");
          setGuide(DEFAULT_GUIDE);
          return;
        }

        if (requestsRes.error) {
          console.error("get-edit-requests returned an error:", requestsRes.error);
          setEditRequests([]);
        } else {
          setEditRequests(requestsRes.data?.requests ?? []);
        }

        setProfile(profileRes.data);
      } catch (err) {
        if (cancelled) return;
        console.error("student data request crashed:", err);
        setProfile(null);
        setEditRequests([]);
        setError("Could not load profile right now.");
        setGuide(DEFAULT_GUIDE);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  async function submitEditRequest(
    fieldName: EditableField,
    newValue: string
  ): Promise<{ error: string | null }> {
    if (!session?.token) {
      return { error: "You are not logged in." };
    }
    const token = session.token;

    const normalizedValue = newValue.trim();
    if (!normalizedValue) {
      return { error: "Please enter a new value." };
    }

    try {
      const { error: requestError } = await supabase.functions.invoke("request-profile-edit", {
        body: {
          field_name: fieldName,
          new_value: normalizedValue,
        },
        headers: { "x-student-authorization": "Bearer " + token },
      });

      if (requestError) {
        console.error("request-profile-edit returned an error:", requestError);
        return {
          error: extractInvokeErrorMessage(requestError) ?? "Could not submit edit request right now.",
        };
      }

      const { data: nextRequests, error: refreshError } = await supabase.functions.invoke<{
        requests: EditRequest[];
      }>("get-edit-requests", {
        body: {},
        headers: { "x-student-authorization": "Bearer " + token },
      });
      if (!refreshError) {
        setEditRequests(nextRequests?.requests ?? []);
      } else {
        console.error("get-edit-requests refresh failed:", refreshError);
      }

      return { error: null };
    } catch (err) {
      console.error("request-profile-edit request crashed:", err);
      return { error: "Could not submit edit request right now." };
    }
  }

  const latestStatusByField: Partial<Record<EditableField, EditRequest["status"]>> = {};
  for (const request of editRequests) {
    const field = request.field_name as EditableField;
    if (!latestStatusByField[field]) {
      latestStatusByField[field] = request.status;
    }
  }

  return { profile, editRequests, isLoading, error, guide, submitEditRequest, latestStatusByField };
}
