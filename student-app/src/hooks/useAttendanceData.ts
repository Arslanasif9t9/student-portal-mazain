import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { AttendanceRecord } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/useAuth";

interface AttendanceApiResponse {
  history: AttendanceRecord[];
}

interface AttendanceState {
  history: AttendanceRecord[];
  isLoading: boolean;
  error: string | null;
}

export function useAttendanceData(): AttendanceState {
  const { session } = useAuth();
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.token) {
      setHistory([]);
      setIsLoading(false);
      setError(null);
      return;
    }
    const token = session.token;

    let cancelled = false;

    async function loadAttendance() {
      setIsLoading(true);
      setError(null);

      try {
        const { data, error: fetchError } = await supabase.functions.invoke<AttendanceApiResponse>(
          "get-attendance",
          {
            body: {},
            headers: { "x-student-authorization": "Bearer " + token },
          }
        );

        if (cancelled) return;

        if (fetchError || !data) {
          console.error("get-attendance returned an error:", fetchError);
          setHistory([]);
          setError("Could not load attendance right now.");
          return;
        }

        setHistory(data.history ?? []);
      } catch (err) {
        if (cancelled) return;
        console.error("get-attendance request crashed:", err);
        setHistory([]);
        setError("Could not load attendance right now.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadAttendance();
    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  return { history, isLoading, error };
}
