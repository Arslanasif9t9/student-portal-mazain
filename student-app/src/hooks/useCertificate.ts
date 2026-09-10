// hooks/useCertificate.ts
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { CertificateInfo } from "@/integrations/supabase/types";

interface CertificateState {
  certificate: CertificateInfo | null;
  isLoading: boolean;
  isIssued: boolean;
  error: string | null;
}

export function useCertificate(): CertificateState {
  const { session } = useAuth();
  const [certificate, setCertificate] = useState<CertificateInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.token) {
      setCertificate(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const { data, error: fnError } = await supabase.functions.invoke<CertificateInfo>(
          "get-certificate",
          {
            body: {},
            headers: { Authorization: `Bearer ${session?.token}` },
          }
        );

        if (cancelled) return;

        // A 404 (no certificate issued yet) comes back as fnError here —
        // that's an expected, normal state, not a failure to surface.
        if (fnError || !data) {
          setCertificate(null);
          return;
        }

        setCertificate(data);
      } catch (err) {
        if (cancelled) return;
        console.error("get-certificate request crashed:", err);
        setCertificate(null);
        setError("Could not check your certificate status right now.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  return { certificate, isLoading, isIssued: certificate !== null, error };
}