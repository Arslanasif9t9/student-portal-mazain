import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Loader } from "./Loader";

export function ProtectedRoute() {
  const { session, isLoading } = useAuth();

  if (isLoading) return <Loader />;
  if (!session) return <Navigate to="/login" replace />;

  return <Outlet />;
}
