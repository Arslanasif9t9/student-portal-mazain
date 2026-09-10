import { useAuth } from "@/hooks/useAuth";

export function Topbar() {
  const { session, logout } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-brand-border bg-white px-6">
      <div>
        <p className="text-sm text-brand-muted">Welcome back,</p>
        <p className="font-semibold text-brand-navy">{session?.name}</p>
      </div>
      <button
        onClick={logout}
        className="rounded-lg border border-brand-border px-3.5 py-1.5 text-sm text-brand-navy transition-colors hover:bg-brand-field"
      >
        Log out
      </button>
    </header>
  );
}
