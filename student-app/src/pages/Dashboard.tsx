import { FormEvent, useMemo, useState } from "react";
import type { EditableField } from "@/hooks/useStudentData";
import { useStudentData } from "@/hooks/useStudentData";

const EDITABLE_OPTIONS: { value: EditableField; label: string }[] = [
  { value: "name", label: "Name" },
  { value: "contact", label: "Contact" },
  { value: "email", label: "Email" },
  { value: "department", label: "Department" },
  { value: "course", label: "Course" },
  { value: "admission_date", label: "Admission Date" },
  { value: "photo_url", label: "Photo URL" },
];

export default function Dashboard() {
  const { profile, editRequests, latestStatusByField, isLoading, error, guide, submitEditRequest } =
    useStudentData();
  const [showEditor, setShowEditor] = useState(false);
  const [fieldName, setFieldName] = useState<EditableField>("contact");
  const [newValue, setNewValue] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedFieldLabel = useMemo(
    () => EDITABLE_OPTIONS.find((item) => item.value === fieldName)?.label ?? "Selected field",
    [fieldName]
  );

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsSubmitting(true);

    const result = await submitEditRequest(fieldName, newValue);
    setIsSubmitting(false);

    if (result.error) {
      setSubmitError(result.error);
      return;
    }

    setSubmitSuccess("Edit request submitted. Admin will review it soon.");
    setNewValue("");
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-brand-navy">Student Dashboard</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Your profile at a glance — request a change to any field below and admin will review it.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="h-64 animate-pulse rounded-xl2 border border-brand-border bg-white" />
          <div className="h-64 animate-pulse rounded-xl2 border border-brand-border bg-white" />
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-6 rounded-xl2 border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <WarningIcon />
            </span>
            <div>
              <p className="text-sm font-semibold text-amber-800">{error}</p>
              <p className="mt-2 text-xs font-medium text-amber-700">Quick checks:</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-amber-700">
                {guide.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {!isLoading && !error && profile && (
        <>
          {/* Quick stat strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatChip label="Roll No." value={profile.roll_no} icon={<IdIcon />} />
            <StatChip label="Course" value={profile.course || "—"} icon={<BookIcon />} />
            <StatChip label="Department" value={profile.department || "—"} icon={<BuildingIcon />} />
            <StatChip
              label="Status"
              value={<StatusBadge status={profile.status} />}
              icon={<PulseIcon />}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
            {/* Profile identity card */}
            <section className="h-fit rounded-xl2 border border-brand-border bg-white p-6 shadow-card">
              <div className="mx-auto flex w-fit items-center justify-center rounded-full bg-brand-gradient p-[3px]">
                {profile.photo_url ? (
                  <img
                    src={profile.photo_url}
                    alt={`${profile.name} profile`}
                    className="h-28 w-28 rounded-full border-4 border-white object-cover"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-brand-field text-brand-muted">
                    <AvatarIcon />
                  </div>
                )}
              </div>

              <h2 className="mt-4 text-center text-lg font-bold text-brand-navy">{profile.name}</h2>
              <p className="text-center text-sm text-brand-muted">{profile.roll_no}</p>

              <div className="mt-3 flex justify-center">
                <StatusBadge status={profile.status} />
              </div>

              <div className="mt-5 space-y-1 border-t border-brand-border pt-4 text-xs text-brand-muted">
                <p className="flex items-center justify-between">
                  <span>Admission date</span>
                  <span className="font-medium text-brand-navy">
                    {profile.admission_date || "—"}
                  </span>
                </p>
              </div>
            </section>

            {/* Profile details + edit request */}
            <section className="rounded-xl2 border border-brand-border bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-brand-navy">Profile Details</h3>
                  <p className="mt-0.5 text-xs text-brand-muted">
                    Need something changed? Submit a request below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEditor((prev) => !prev)}
                  className="flex items-center gap-1.5 rounded-lg bg-brand-gradient px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
                >
                  <EditIcon />
                  {showEditor ? "Close Edit Form" : "Edit Profile"}
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Field
                  label="Contact"
                  fieldName="contact"
                  value={profile.contact}
                  icon={<PhoneIcon />}
                  status={latestStatusByField.contact}
                  onRequestEdit={(field) => {
                    setFieldName(field);
                    setShowEditor(true);
                  }}
                />
                <Field
                  label="Email"
                  fieldName="email"
                  value={profile.email}
                  icon={<MailIcon />}
                  status={latestStatusByField.email}
                  onRequestEdit={(field) => {
                    setFieldName(field);
                    setShowEditor(true);
                  }}
                />
                <Field
                  label="Department"
                  fieldName="department"
                  value={profile.department}
                  icon={<BuildingIcon />}
                  status={latestStatusByField.department}
                  onRequestEdit={(field) => {
                    setFieldName(field);
                    setShowEditor(true);
                  }}
                />
                <Field
                  label="Course"
                  fieldName="course"
                  value={profile.course}
                  icon={<BookIcon />}
                  status={latestStatusByField.course}
                  onRequestEdit={(field) => {
                    setFieldName(field);
                    setShowEditor(true);
                  }}
                />
                <Field
                  label="Admission Date"
                  fieldName="admission_date"
                  value={profile.admission_date}
                  icon={<CalendarIcon />}
                  status={latestStatusByField.admission_date}
                  onRequestEdit={(field) => {
                    setFieldName(field);
                    setShowEditor(true);
                  }}
                />
              </div>

              {showEditor && (
                <form
                  onSubmit={handleEditSubmit}
                  className="mt-6 rounded-xl2 border border-brand-border bg-brand-field p-5"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand-indigo shadow-sm">
                      <EditIcon />
                    </span>
                    <h4 className="text-sm font-bold text-brand-navy">Request profile edit</h4>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-brand-muted" htmlFor="fieldName">
                        Field
                      </label>
                      <select
                        id="fieldName"
                        value={fieldName}
                        onChange={(e) => setFieldName(e.target.value as EditableField)}
                        className="w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 text-sm text-brand-navy focus:border-brand-indigo focus:outline-none"
                      >
                        {EDITABLE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-brand-muted" htmlFor="newValue">
                        New value for {selectedFieldLabel}
                      </label>
                      <input
                        id="newValue"
                        type={fieldName === "admission_date" ? "date" : "text"}
                        value={newValue}
                        onChange={(e) => setNewValue(e.target.value)}
                        className="w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 text-sm text-brand-navy placeholder:text-brand-muted focus:border-brand-indigo focus:outline-none"
                        placeholder="Enter new value"
                      />
                    </div>
                  </div>

                  {submitError && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-red-600">
                      <WarningIcon /> {submitError}
                    </p>
                  )}
                  {submitSuccess && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-teal-700">
                      <CheckIcon /> {submitSuccess}
                    </p>
                  )}

                  <div className="mt-5 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="rounded-lg bg-brand-gradient px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                    >
                      {isSubmitting ? "Submitting…" : "Submit Edit Request"}
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-6 border-t border-brand-border pt-4">
                <h4 className="text-sm font-semibold text-brand-navy">Recent edit requests</h4>
                {editRequests.length === 0 ? (
                  <p className="mt-2 text-xs text-brand-muted">No requests submitted yet.</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {editRequests.slice(0, 6).map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-field px-3 py-2"
                      >
                        <div>
                          <p className="text-xs font-medium text-brand-navy">{prettyFieldName(request.field_name)}</p>
                          <p className="text-[11px] text-brand-muted">Requested: {formatDate(request.requested_at)}</p>
                        </div>
                        <RequestStatusBadge status={request.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function StatChip({ label, value, icon }: { label: string; value: React.ReactNode; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl2 border border-brand-border bg-white px-4 py-3 shadow-card">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-field text-brand-indigo">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-brand-muted">{label}</p>
        <p className="truncate text-sm font-semibold text-brand-navy">{value}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isActive = status === "active";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        isActive ? "bg-teal-50 text-teal-700" : "bg-red-50 text-red-600"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-teal-500" : "bg-red-500"}`} />
      {isActive ? "Active" : "Dropped"}
    </span>
  );
}

function Field({
  label,
  fieldName,
  value,
  icon,
  status,
  onRequestEdit,
}: {
  label: string;
  fieldName: EditableField;
  value: string | null;
  icon: React.ReactNode;
  status?: "pending" | "approved" | "rejected";
  onRequestEdit: (field: EditableField) => void;
}) {
  return (
    <div className="rounded-lg bg-brand-field px-3.5 py-3">
      <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-brand-indigo shadow-sm">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-brand-muted">{label}</p>
        <p className="mt-0.5 truncate text-sm font-medium text-brand-navy">{value || "—"}</p>
          {status && (
            <div className="mt-1">
              <RequestStatusBadge status={status} />
            </div>
          )}
        </div>
      </div>
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          onClick={() => onRequestEdit(fieldName)}
          className="rounded-md border border-brand-border bg-white px-2.5 py-1 text-[11px] font-medium text-brand-navy hover:bg-brand-field"
        >
          Request Edit
        </button>
      </div>
    </div>
  );
}

function RequestStatusBadge({ status }: { status: "pending" | "approved" | "rejected" }) {
  const classes =
    status === "approved"
      ? "bg-teal-50 text-teal-700"
      : status === "rejected"
      ? "bg-red-50 text-red-600"
      : "bg-amber-50 text-amber-700";
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${classes}`}>{status}</span>;
}

function prettyFieldName(fieldName: string): string {
  return fieldName
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString();
}

function AvatarIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 12a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm-7 8a7 7 0 0 1 14 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IdIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="9" cy="12" r="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M14 10h4M14 14h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5a2 2 0 0 1 2-2h11v16H6a2 2 0 0 0-2 2V5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M6 19h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="1" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PulseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 12h4l2-6 4 12 2-6h6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.5.6 3.6.1.4 0 .8-.3 1L6.6 10.8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 9v4m0 4h.01M10.3 3.9 2.7 17a1.8 1.8 0 0 0 1.6 2.7h15.4a1.8 1.8 0 0 0 1.6-2.7L13.7 3.9a1.8 1.8 0 0 0-3.4 0Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m5 13 4 4L19 7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}