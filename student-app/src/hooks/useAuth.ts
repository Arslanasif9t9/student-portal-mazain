import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { StudentSession } from "@/integrations/supabase/types";

const SESSION_KEY = "mazain_student_session";

// sessionStorage (not localStorage) is a deliberate choice from the build
// guide (Section 18): the session must end when the tab/browser fully
// closes, but survive a plain page refresh.
function readStoredSession(): StudentSession | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StudentSession;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

function writeStoredSession(session: StudentSession | null) {
  if (session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

interface AuthContextValue {
  session: StudentSession | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ error: string | null }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthState(): AuthContextValue {
  const [session, setSession] = useState<StudentSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setSession(readStoredSession());
    setIsLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    try {
      // Calls the student-login Edge Function (Section 9). It verifies the
      // credentials against student_credentials server-side and returns a
      // session token — the plain password never touches storage here.
      const { data, error } = await supabase.functions.invoke<StudentSession>(
        "student-login",
        { body: { username, password } }
      );

      if (error || !data) {
        // Generic error only — Section 11 says never reveal whether the
        // username or the password was wrong.
        return { error: "Incorrect username or password." };
      }

      writeStoredSession(data);
      setSession(data);
      return { error: null };
    } catch (err) {
      console.error("student-login request failed:", err);
      return {
        error: "Could not reach login service. Check Edge Functions are running, then try again.",
      };
    }
  }, []);

  const logout = useCallback(() => {
    writeStoredSession(null);
    setSession(null);
  }, []);

  return { session, isLoading, login, logout };
}

export { AuthContext };

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthContext.Provider>");
  }
  return ctx;
}
