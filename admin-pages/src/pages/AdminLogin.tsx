// pages/AdminLogin.tsx
//
// DEV/TESTING ONLY. The real admin login already exists in the current
// production admin panel (see the reference screenshot) — this page is
// only here so you can sign in and test admin-create-login /
// admin-issue-certificate locally before this folder gets merged. Delete
// it at merge time; don't ship a second admin login.
//
// To create a test admin user: Supabase Dashboard -> Authentication ->
// Users -> Add user (set an email + password there, then use them here).

import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export default function AdminLogin() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const { error: loginError } = await login(email.trim(), password);
    setIsSubmitting(false);

    if (loginError) {
      setError(loginError);
      return;
    }
    navigate("/student-logins", { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl2 border border-brand-border bg-white p-8 shadow-card">
        <div className="flex flex-col items-center text-center">
          <h1 className="mt-2 text-2xl font-bold text-brand-navy">Mazain Solution</h1>
          <p className="mt-1 text-sm text-brand-muted">Admin Login (dev/testing)</p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm text-brand-muted">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg bg-brand-field px-3.5 py-2.5 text-sm text-brand-navy focus:outline-none"
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm text-brand-muted">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg bg-brand-field px-3.5 py-2.5 text-sm text-brand-navy focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-brand-gradient py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {isSubmitting ? "Logging in…" : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-brand-muted">
          Access restricted to authorized admins only.
        </p>
      </div>
    </div>
  );
}
