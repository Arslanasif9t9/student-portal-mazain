// components/StudentPicker.tsx
//
// The build guide's admin pages (Section 10) all start with "search/select
// a student", but Section 10's API list has no list-students endpoint —
// that's a gap in the spec, since the real production admin system
// already has student search elsewhere (attendance/fees pages). Once
// this folder is merged into portal.mazainsolution.com, swap this out
// for whatever student picker already exists there instead of this.
//
// Also includes an "Add new student" inline form, calling the
// non-guide admin-create-student function — see that function's header
// comment for why it exists.

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface StudentSearchResult {
  id: string;
  name: string;
  roll_no: string;
  course: string | null;
  status: string;
}

interface StudentPickerProps {
  onSelect: (student: StudentSearchResult) => void;
  selected: StudentSearchResult | null;
}

export function StudentPicker({ onSelect, selected }: StudentPickerProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StudentSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    let cancelled = false;
    setIsSearching(true);

    const timeout = setTimeout(async () => {
      const { data, error } = await supabase
        .from("students")
        .select("id, name, roll_no, course, status")
        .or(`name.ilike.%${query}%,roll_no.ilike.%${query}%`)
        .limit(8);

      if (cancelled) return;
      setIsSearching(false);
      if (!error && data) setResults(data as StudentSearchResult[]);
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [query]);

  if (selected) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-field px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-brand-navy">{selected.name}</p>
          <p className="text-xs text-brand-muted">
            {selected.roll_no} · {selected.course ?? "No course"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelect(null as unknown as StudentSearchResult)}
          className="text-xs font-medium text-brand-indigo hover:underline"
        >
          Change
        </button>
      </div>
    );
  }

  if (showAddForm) {
    return (
      <AddStudentForm
        initialName={query}
        onCancel={() => setShowAddForm(false)}
        onCreated={(student) => {
          setShowAddForm(false);
          setQuery("");
          onSelect(student);
        }}
      />
    );
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or roll no…"
        className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-navy placeholder:text-brand-muted focus:border-brand-indigo focus:outline-none"
      />

      {isSearching && <p className="mt-1.5 text-xs text-brand-muted">Searching…</p>}

      {(results.length > 0 || query.trim().length > 0) && !isSearching && (
        <ul className="absolute z-10 mt-1.5 w-full overflow-hidden rounded-lg border border-brand-border bg-white shadow-card">
          {results.map((student) => (
            <li key={student.id}>
              <button
                type="button"
                onClick={() => {
                  onSelect(student);
                  setQuery("");
                  setResults([]);
                }}
                className="flex w-full flex-col items-start px-3.5 py-2.5 text-left text-sm hover:bg-brand-field"
              >
                <span className="font-medium text-brand-navy">{student.name}</span>
                <span className="text-xs text-brand-muted">
                  {student.roll_no} · {student.course ?? "No course"} · {student.status}
                </span>
              </button>
            </li>
          ))}

          {query.trim().length > 0 && (
            <li className="border-t border-brand-border">
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm font-medium text-brand-indigo hover:bg-brand-field"
              >
                <PlusIcon />
                {results.length > 0
                  ? "Can't find them? Add as a new student"
                  : `Add "${query}" as a new student`}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

function AddStudentForm({
  initialName,
  onCancel,
  onCreated,
}: {
  initialName: string;
  onCancel: () => void;
  onCreated: (student: StudentSearchResult) => void;
}) {
  const [name, setName] = useState(initialName);
  const [rollNo, setRollNo] = useState("");
  const [course, setCourse] = useState("");
  const [department, setDepartment] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // This is a plain function, not a <form onSubmit>, because this
  // component is always used inside ManageStudentLogins/IssueCertificate,
  // which already wrap their whole page in a <form>. A <form> nested
  // inside another <form> is invalid HTML — the browser silently drops
  // the inner one, so its submit button does nothing at all. Calling
  // this directly from a type="button" onClick avoids that entirely.
  async function handleCreateStudent() {
    setError(null);

    if (!name.trim() || !rollNo.trim()) {
      setError("Name and roll number are required.");
      return;
    }

    setIsSubmitting(true);
    const { data, error: fnError } = await supabase.functions.invoke<{
      success: boolean;
      student: StudentSearchResult;
    }>("admin-create-student", {
      body: {
        name: name.trim(),
        roll_no: rollNo.trim(),
        course: course.trim() || undefined,
        department: department.trim() || undefined,
        contact: contact.trim() || undefined,
        email: email.trim() || undefined,
      },
    });
    setIsSubmitting(false);

    if (fnError || !data?.success) {
      setError("Could not create student. The roll number may already be in use.");
      return;
    }

    onCreated(data.student);
  }

  return (
    <div className="rounded-lg border border-brand-border bg-brand-field p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-brand-navy">Add new student</p>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-medium text-brand-muted hover:text-brand-navy"
        >
          Cancel
        </button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs text-brand-muted">Full name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-brand-muted">Roll no. *</label>
          <input
            value={rollNo}
            onChange={(e) => setRollNo(e.target.value)}
            placeholder="e.g. MS-2026-002"
            className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy placeholder:text-brand-muted focus:border-brand-indigo focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-brand-muted">Course</label>
          <input
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-brand-muted">Department</label>
          <input
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-brand-muted">Contact</label>
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-brand-muted">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
          />
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}

      <button
        type="button"
        onClick={handleCreateStudent}
        disabled={isSubmitting}
        className="mt-4 w-full rounded-lg bg-brand-gradient py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
      >
        {isSubmitting ? "Creating…" : "Create Student"}
      </button>
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}