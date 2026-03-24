import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { MonitoringSignalRBridge } from "@/components/MonitoringSignalRBridge";
import { useAuth } from "@/hooks/useAuth";
import { DashboardDetailPage } from "@/pages/DashboardDetailPage";
import { DashboardListPage } from "@/pages/DashboardListPage";
import { DataSourcesPage } from "@/pages/DataSourcesPage";
import { LoginPage } from "@/pages/LoginPage";

function RequireAuth() {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return (
    <>
      <MonitoringSignalRBridge />
      <Outlet />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/app/dashboards" element={<DashboardListPage />} />
        <Route path="/app/dashboards/:id" element={<DashboardDetailPage />} />
        <Route path="/app/data-sources" element={<DataSourcesPage />} />
      </Route>
      <Route path="/" element={<Navigate to="/app/dashboards" replace />} />
      <Route path="*" element={<Navigate to="/app/dashboards" replace />} />
    </Routes>
  );
}
