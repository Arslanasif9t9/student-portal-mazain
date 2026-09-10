import { NavLink, Outlet } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export function AdminLayout() {
  const { logout } = useAdminAuth();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-brand-border bg-white px-6 py-4">
        <nav className="flex gap-4 text-sm font-medium">
          <NavLink
            to="/student-logins"
            className={({ isActive }) => (isActive ? "text-brand-indigo" : "text-brand-muted")}
          >
            Student Logins
          </NavLink>
          <NavLink
            to="/issue-certificate"
            className={({ isActive }) => (isActive ? "text-brand-indigo" : "text-brand-muted")}
          >
            Issue Certificate
          </NavLink>
          <NavLink
            to="/edit-requests"
            className={({ isActive }) => (isActive ? "text-brand-indigo" : "text-brand-muted")}
          >
            Edit Requests
          </NavLink>
        </nav>
        <button
          onClick={() => logout()}
          className="rounded-lg border border-brand-border px-3.5 py-1.5 text-sm text-brand-navy hover:bg-brand-field"
        >
          Log out
        </button>
      </header>
      <Outlet />
    </div>
  );
}
