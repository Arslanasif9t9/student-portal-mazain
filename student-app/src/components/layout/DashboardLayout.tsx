import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { useAuth } from "@/hooks/useAuth";
import { useIdleLogout } from "@/hooks/useIdleLogout";
import { useFeesData } from "@/hooks/useFeesData";
import { AlertBanner } from "@/components/common/AlertBanner";
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";

export function DashboardLayout() {
  const { session, logout } = useAuth();
  const { fees } = useFeesData();
  const navigate = useNavigate();

  const handleIdle = useCallback(() => {
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  useIdleLogout(handleIdle, Boolean(session));

  const alertMessage = buildFeeAlertMessage(fees?.due_date ?? null, fees?.pending_amount ?? 0, fees?.show_alert ?? false);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <MobileMenu />
        <Topbar />
        <main className="flex-1 bg-[#F5F6F8] p-6">
          {alertMessage && (
            <div className="mb-5">
              <AlertBanner message={alertMessage} />
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function buildFeeAlertMessage(dueDate: string | null, pendingAmount: number, showAlert: boolean): string | null {
  if (!showAlert || !dueDate || pendingAmount <= 0) return null;

  const now = new Date();
  const due = new Date(dueDate + "T00:00:00");
  if (Number.isNaN(due.getTime())) {
    return `Fee pending: Rs ${pendingAmount.toLocaleString()}. Please clear it soon.`;
  }

  const diffMs = due.getTime() - now.getTime();
  const days = Math.ceil(diffMs / (24 * 60 * 60 * 1000));

  if (days >= 0) {
    return `Fee due in ${days} day${days === 1 ? "" : "s"} (due ${dueDate}) — pending Rs ${pendingAmount.toLocaleString()}.`;
  }

  return `Fee overdue since ${dueDate} — pending Rs ${pendingAmount.toLocaleString()}.`;
}
