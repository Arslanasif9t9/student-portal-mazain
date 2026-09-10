import { FormEvent, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StudentPicker, type StudentSearchResult } from "@/components/StudentPicker";

function generatePassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 10; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export default function ManageStudentLogins() {
  const [student, setStudent] = useState<StudentSearchResult | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ username: string; password: string } | null>(
    null
  );

  function handleSelectStudent(next: StudentSearchResult) {
    setStudent(next);
    setSuccessInfo(null);
    setError(null);
    if (next) {
      // Sensible default: first-name.roll-no-suffix — admin can change it.
      const suggested = next.name.split(" ")[0]?.toLowerCase() ?? "";
      setUsername(suggested);
    } else {
      setUsername("");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessInfo(null);

    if (!student) {
      setError("Select a student first.");
      return;
    }
    if (!username.trim() || !password) {
      setError("Username and password are required.");
      return;
    }

    setIsSubmitting(true);
    const { data, error: fnError } = await supabase.functions.invoke<{
      success: boolean;
      username: string;
    }>("admin-create-login", {
      body: { student_id: student.id, username: username.trim(), password },
    });
    setIsSubmitting(false);

    if (fnError || !data?.success) {
      setError(
        // supabase-js surfaces the function's status via fnError; the actual
        // message body needs a manual fetch of fnError.context in some
        // versions — showing a safe generic fallback either way.
        "Could not save this login. The username may already be taken."
      );
      return;
    }

    setSuccessInfo({ username: data.username, password });
    setPassword("");
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold text-brand-navy">Manage Student Logins</h1>
      <p className="mt-1 text-sm text-brand-muted">
        Create a new login for a student, or reset one that already exists.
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
          <label className="mb-1.5 block text-xs font-medium text-brand-muted" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
            placeholder="e.g. ali.raza"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-muted" htmlFor="password">
            Password
          </label>
          <div className="flex gap-2">
            <input
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
              placeholder="Set or reset the password"
            />
            <button
              type="button"
              onClick={() => setPassword(generatePassword())}
              className="shrink-0 rounded-lg border border-brand-border px-3.5 py-2.5 text-xs font-medium text-brand-navy hover:bg-brand-field"
            >
              Generate
            </button>
          </div>
        </div>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        {successInfo && (
          <div className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-teal-800">
            <p className="font-semibold">Login saved.</p>
            <p className="mt-1">
              Username: <span className="font-mono">{successInfo.username}</span>
            </p>
            <p>
              Password: <span className="font-mono">{successInfo.password}</span>
            </p>
            <p className="mt-2 text-xs text-teal-700">
              Share these with the student now — the password isn't stored anywhere
              retrievable after this.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-brand-gradient py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
        >
          {isSubmitting ? "Saving…" : "Save Login"}
        </button>
      </form>
    </div>
  );
}
