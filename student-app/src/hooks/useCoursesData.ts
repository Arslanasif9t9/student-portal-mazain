import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { CourseInfo } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/useAuth";

interface CoursesApiResponse {
  courses: CourseInfo[];
}

interface CoursesState {
  courses: CourseInfo[];
  isLoading: boolean;
  error: string | null;
}

export function useCoursesData(): CoursesState {
  const { session } = useAuth();
  const [courses, setCourses] = useState<CourseInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.token) {
      setCourses([]);
      setError(null);
      setIsLoading(false);
      return;
    }
    const token = session.token;

    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      setError(null);

      try {
        const { data, error: fetchError } = await supabase.functions.invoke<CoursesApiResponse>(
          "get-courses",
          {
            body: {},
            headers: { "x-student-authorization": "Bearer " + token },
          }
        );

        if (cancelled) return;

        if (fetchError || !data) {
          console.error("get-courses returned an error:", fetchError);
          setCourses([]);
          setError("Could not load courses right now.");
          return;
        }

        setCourses(data.courses ?? []);
      } catch (err) {
        if (cancelled) return;
        console.error("get-courses request crashed:", err);
        setCourses([]);
        setError("Could not load courses right now.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadCourses();
    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  return { courses, isLoading, error };
}
