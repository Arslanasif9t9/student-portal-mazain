import { Navigate, Route, Routes } from "react-router-dom";
import { AdminAuthContext, useAdminAuthState } from "@/hooks/useAdminAuth";
import { ProtectedAdminRoute } from "@/components/ProtectedAdminRoute";
import { AdminLayout } from "@/components/AdminLayout";
import AdminLogin from "@/pages/AdminLogin";
import ManageStudentLogins from "@/pages/ManageStudentLogins";
import IssueCertificate from "@/pages/IssueCertificate";
import EditRequests from "@/pages/EditRequests";

export default function App() {
  const auth = useAdminAuthState();

  return (
    <AdminAuthContext.Provider value={auth}>
      <Routes>
        <Route path="/login" element={<AdminLogin />} />

        <Route element={<ProtectedAdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/student-logins" element={<ManageStudentLogins />} />
            <Route path="/issue-certificate" element={<IssueCertificate />} />
            <Route path="/edit-requests" element={<EditRequests />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/student-logins" replace />} />
      </Routes>
    </AdminAuthContext.Provider>
  );
}
