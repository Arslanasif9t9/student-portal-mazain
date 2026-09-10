import { useMemo, useState } from "react";
import { useAttendanceData } from "@/hooks/useAttendanceData";

export default function Attendance() {
  const { history, isLoading, error } = useAttendanceData();
  const [selectedMonth, setSelectedMonth] = useState("all");

  const monthOptions = useMemo(() => {
    const months = new Set<string>();
    for (const item of history) {
      const month = extractMonth(item.date);
      if (month) months.add(month);
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [history]);

  const filteredHistory = useMemo(() => {
    if (selectedMonth === "all") return history;
    return history.filter((item) => extractMonth(item.date) === selectedMonth);
  }, [history, selectedMonth]);

  const summary = useMemo(() => {
    return filteredHistory.reduce(
      (acc, item) => {
        if (item.status === "present") acc.present += 1;
        if (item.status === "absent") acc.absent += 1;
        if (item.status === "leave") acc.leave += 1;
        return acc;
      },
      { present: 0, absent: 0, leave: 0 }
    );
  }, [filteredHistory]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-navy">Attendance</h1>
          <p className="mt-1 text-sm text-brand-muted">Full history with month-wise filtering.</p>
        </div>

        <div>
          <label htmlFor="attendance-month" className="mb-1 block text-xs text-brand-muted">
            Filter by month
          </label>
          <select
            id="attendance-month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:outline-none"
          >
            <option value="all">All months</option>
            {monthOptions.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && (
        <div className="mt-6 rounded-xl2 border border-brand-border bg-white p-8 text-center text-sm text-brand-muted">
          Loading attendance...
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-6 rounded-xl2 border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          {error}
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <SummaryCard label="Present" value={String(summary.present)} />
            <SummaryCard label="Absent" value={String(summary.absent)} />
            <SummaryCard label="Leave" value={String(summary.leave)} />
          </div>

          <div className="mt-6 overflow-hidden rounded-xl2 border border-brand-border bg-white shadow-card">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-brand-field text-left text-brand-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-4 py-6 text-center text-brand-muted">
                      No attendance records found for this month.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((item) => (
                    <tr key={item.date} className="border-t border-brand-border text-brand-navy">
                      <td className="px-4 py-3">{formatDate(item.date)}</td>
                      <td className="px-4 py-3 capitalize">{item.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function extractMonth(value: string): string | null {
  if (value.length >= 7) return value.slice(0, 7);
  return null;
}

function formatDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl2 border border-brand-border bg-white p-4 shadow-card">
      <p className="text-xs text-brand-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold text-brand-navy">{value}</p>
    </div>
  );
}
