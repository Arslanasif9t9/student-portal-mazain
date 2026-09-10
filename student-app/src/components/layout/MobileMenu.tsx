import { useState } from "react";
import { NavLink } from "react-router-dom";

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-brand-border bg-white md:hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-brand-navy"
        aria-expanded={open}
      >
        Menu
        <span className={`transition-transform ${open ? "rotate-180" : ""}`}>⌄</span>
      </button>

      {open && (
        <nav className="flex flex-col gap-1 px-4 pb-3">
          <NavLink
            to="/dashboard"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-brand-navy hover:bg-brand-field"
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/courses"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-brand-navy hover:bg-brand-field"
          >
            Courses
          </NavLink>
          <NavLink
            to="/fees"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-brand-navy hover:bg-brand-field"
          >
            Fees
          </NavLink>
        </nav>
      )}
    </div>
  );
}
