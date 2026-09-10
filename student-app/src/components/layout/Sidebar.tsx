import { NavLink } from "react-router-dom";
import { BrandMark } from "@/components/common/BrandMark";

// Keep all final nav items visible so the shell matches production; only
// pages that are ready for the current phase are enabled.
const NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard", enabled: true },
  { label: "Profile", to: "/profile", enabled: false },
  { label: "Attendance", to: "/attendance", enabled: true },
  { label: "Courses", to: "/courses", enabled: true },
  { label: "Fees", to: "/fees", enabled: true },
  { label: "Certificate", to: "/certificate", enabled: true },
];

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-brand-border bg-white md:flex">
      <div className="flex items-center gap-2 px-6 py-5">
        <BrandMark size={32} />
        <span className="font-semibold text-brand-navy">Mazain Solution</span>
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {NAV_ITEMS.map((item) =>
          item.enabled ? (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-field text-brand-navy"
                    : "text-brand-muted hover:bg-brand-field hover:text-brand-navy"
                }`
              }
            >
              {item.label}
            </NavLink>
          ) : (
            <span
              key={item.to}
              className="cursor-not-allowed rounded-lg px-3 py-2 text-sm font-medium text-brand-muted/50"
              title="Coming in a later phase"
            >
              {item.label}
            </span>
          )
        )}
      </nav>
    </aside>
  );
}
