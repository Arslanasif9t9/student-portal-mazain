import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { BrandMark } from "@/components/common/BrandMark";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Enter your username and password.");
      return;
    }

    setIsSubmitting(true);
    const { error: loginError } = await login(username.trim(), password);
    setIsSubmitting(false);

    if (loginError) {
      setError(loginError);
      return;
    }

    navigate("/dashboard", { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl2 border border-brand-border bg-white p-8 shadow-card">
        <div className="flex flex-col items-center text-center">
          <BrandMark />
          <h1 className="mt-5 text-2xl font-bold text-brand-navy">Mazain Solution</h1>
          <p className="mt-1 text-sm text-brand-muted">Student Login</p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm text-brand-muted">
              Username
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-transparent bg-brand-field px-3.5 py-2.5 focus-within:border-brand-indigo">
              <UserIcon />
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="roll no. or username"
                className="w-full bg-transparent text-sm text-brand-navy placeholder:text-brand-muted focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm text-brand-muted">
              Password
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-transparent bg-brand-field px-3.5 py-2.5 focus-within:border-brand-indigo">
              <LockIcon />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent text-sm text-brand-navy placeholder:text-brand-muted focus:outline-none"
              />
            </div>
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
          No signup — your login is created by your admin.
        </p>
      </div>
    </div>
  );
}

function UserIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-brand-muted">
      <path
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-brand-muted">
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 11V8a4 4 0 1 1 8 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
