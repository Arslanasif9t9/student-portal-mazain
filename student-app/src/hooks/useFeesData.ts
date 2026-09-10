import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { FeesResponse } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/useAuth";

interface FeesState {
  fees: FeesResponse | null;
  isLoading: boolean;
  error: string | null;
}

export function useFeesData(): FeesState {
  const { session } = useAuth();
  const [fees, setFees] = useState<FeesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.token) {
      setFees(null);
      setError(null);
      setIsLoading(false);
      return;
    }
    const token = session.token;

    let cancelled = false;

    async function loadFees() {
      setIsLoading(true);
      setError(null);

      try {
        const { data, error: fetchError } = await supabase.functions.invoke<FeesResponse>("get-fees", {
          body: {},
          headers: { "x-student-authorization": "Bearer " + token },
        });

        if (cancelled) return;

        if (fetchError || !data) {
          console.error("get-fees returned an error:", fetchError);
          setFees(null);
          setError("Could not load fee details right now.");
          return;
        }

        setFees(data);
      } catch (err) {
        if (cancelled) return;
        console.error("get-fees request crashed:", err);
        setFees(null);
        setError("Could not load fee details right now.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadFees();
    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  return { fees, isLoading, error };
}
