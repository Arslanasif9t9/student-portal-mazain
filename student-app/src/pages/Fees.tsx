import { useFeesData } from "@/hooks/useFeesData";

export default function Fees() {
  const { fees, isLoading, error } = useFeesData();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-brand-navy">Fees</h1>
      <p className="mt-1 text-sm text-brand-muted">Your fee summary and payment history.</p>

      {isLoading && (
        <div className="mt-6 rounded-xl2 border border-brand-border bg-white p-8 text-center text-sm text-brand-muted">
          Loading fee details...
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-6 rounded-xl2 border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          {error}
        </div>
      )}

      {!isLoading && !error && fees && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard label="Total Fee" value={formatMoney(fees.total_amount)} />
            <SummaryCard label="Paid" value={formatMoney(fees.paid_amount)} />
            <SummaryCard label="Pending" value={formatMoney(fees.pending_amount)} />
            <SummaryCard label="Next Due Date" value={fees.due_date ?? "-"} />
          </div>

          <div className="mt-6 overflow-hidden rounded-xl2 border border-brand-border bg-white shadow-card">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-brand-field text-left text-brand-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Month</th>
                  <th className="px-4 py-3 font-medium">Fee</th>
                  <th className="px-4 py-3 font-medium">Paid</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Paid Date</th>
                </tr>
              </thead>
              <tbody>
                {fees.history.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-brand-muted">
                      No fee records found.
                    </td>
                  </tr>
                ) : (
                  fees.history.map((item) => (
                    <tr key={item.month} className="border-t border-brand-border text-brand-navy">
                      <td className="px-4 py-3">{item.month}</td>
                      <td className="px-4 py-3">{formatMoney(item.fee_amount)}</td>
                      <td className="px-4 py-3">{formatMoney(item.paid_amount)}</td>
                      <td className="px-4 py-3 capitalize">{item.status}</td>
                      <td className="px-4 py-3">{item.paid_date ?? "-"}</td>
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

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl2 border border-brand-border bg-white p-4 shadow-card">
      <p className="text-xs text-brand-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold text-brand-navy">{value}</p>
    </div>
  );
}

function formatMoney(value: number): string {
  return `Rs ${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}
