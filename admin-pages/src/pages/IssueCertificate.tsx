import { FormEvent, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StudentPicker, type StudentSearchResult } from "@/components/StudentPicker";

export default function IssueCertificate() {
  const [student, setStudent] = useState<StudentSearchResult | null>(null);
  const [courseName, setCourseName] = useState("");
  const [certificateNo, setCertificateNo] = useState("");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSelectStudent(next: StudentSearchResult) {
    setStudent(next);
    setSuccess(null);
    setError(null);
    setCourseName(next?.course ?? "");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!student) {
      setError("Select a student first.");
      return;
    }
    if (!courseName.trim() || !certificateNo.trim() || !issueDate) {
      setError("Course name, certificate number and issue date are all required.");
      return;
    }

    setIsSubmitting(true);
    const { data, error: fnError } = await supabase.functions.invoke<{
      success: boolean;
      certificate_id: string;
    }>("admin-issue-certificate", {
      body: {
        student_id: student.id,
        course_name: courseName.trim(),
        certificate_no: certificateNo.trim(),
        issue_date: issueDate,
      },
    });
    setIsSubmitting(false);

    if (fnError || !data?.success) {
      setError("Could not issue this certificate. The certificate number may already be in use.");
      return;
    }

    setSuccess(`Certificate ${certificateNo} issued — it's now visible to the student.`);
    setCertificateNo("");
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold text-brand-navy">Issue Certificate</h1>
      <p className="mt-1 text-sm text-brand-muted">
        This is the only action that makes a certificate downloadable on the student side.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-xl2 border border-brand-border bg-white p-6 shadow-card"
      >
        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-muted">Student</label>
          <StudentPicker selected={student} onSelect={handleSelectStudent} />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-muted" htmlFor="courseName">
            Course name
          </label>
          <input
            id="courseName"
            value={courseName}
            onChange={(e) => setCourseName(e.target.value)}
            className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-brand-muted" htmlFor="certNo">
              Certificate number
            </label>
            <input
              id="certNo"
              value={certificateNo}
              onChange={(e) => setCertificateNo(e.target.value)}
              placeholder="e.g. CERT-2026-0002"
              className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-navy placeholder:text-brand-muted focus:border-brand-indigo focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-brand-muted" htmlFor="issueDate">
              Issue date
            </label>
            <input
              id="issueDate"
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
            />
          </div>
        </div>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
        {success && <p className="text-sm font-medium text-teal-700">{success}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-brand-gradient py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
        >
          {isSubmitting ? "Issuing…" : "Issue Certificate"}
        </button>
      </form>
    </div>
  );
}
