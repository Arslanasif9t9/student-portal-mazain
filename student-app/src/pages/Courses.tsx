import { useCoursesData } from "@/hooks/useCoursesData";

export default function Courses() {
  const { courses, isLoading, error } = useCoursesData();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-brand-navy">Courses</h1>
      <p className="mt-1 text-sm text-brand-muted">Your enrolled course and class timing.</p>

      {isLoading && (
        <div className="mt-6 rounded-xl2 border border-brand-border bg-white p-8 text-center text-sm text-brand-muted">
          Loading courses...
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-6 rounded-xl2 border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          {error}
        </div>
      )}

      {!isLoading && !error && (
        <div className="mt-6 rounded-xl2 border border-brand-border bg-white p-5 shadow-card">
          {courses.length === 0 ? (
            <p className="text-sm text-brand-muted">No course assigned yet.</p>
          ) : (
            <div className="grid gap-3">
              {courses.map((course) => (
                <div key={course.name} className="rounded-lg bg-brand-field px-4 py-3">
                  <p className="text-sm font-semibold text-brand-navy">{course.name}</p>
                  <p className="mt-1 text-xs text-brand-muted">Timing: {course.timing ?? "Not set yet"}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
