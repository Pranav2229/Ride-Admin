import { Routes, Route, Navigate, useParams } from "react-router-dom";
import { getAdminRole } from "./services/api";

import AdminLayout from "./components/Layout/AdminLayout";
import AdminLogin from "./pages/AdminLogin";

import Dashboard from "./pages/Dashboard";
import RideRequestsPage from "./pages/RideRequestsPage";
import LiveRidesPage from "./pages/LiveRidesPage";
import DriversPage from "./pages/DriversPage";
import DriverKYCPage from "./pages/DriverKYCPage";
import DriverDocumentsPage from "./pages/DriverDocumentsPage";
import TripManagementPage from "./pages/TripManagementPage";
import CustomersPage from "./pages/CustomersPage";
import VehiclesPage from "./pages/VehiclesPage";
import PaymentsPage from "./pages/PaymentsPage";
import WalletsPage from "./pages/WalletsPage";
import OffersPage from "./pages/OffersPage";
import RideHistoryPage from "./pages/RideHistoryPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";

function RedirectToDriverDocs() {
  const { id } = useParams();
  return <Navigate to={`/driver-documents/${id}`} replace />;
}

function RequireRole({ allowedRoles, children }) {
  const role = getAdminRole();
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function App() {
  return (
    <Routes>
      {/* Login page */}
      <Route path="/login" element={<AdminLogin />} />

      {/* Admin pages */}
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="/login" replace />} />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="ride-requests" element={<RideRequestsPage />} />
        <Route path="live-rides" element={<LiveRidesPage />} />
        <Route path="drivers" element={<DriversPage />} />
        <Route path="driver-kyc" element={<DriverKYCPage />} />
        <Route path="driver-documents" element={<DriverDocumentsPage />} />
        <Route path="driver-documents/:id" element={<DriverDocumentsPage />} />
        <Route path="trip-management" element={<TripManagementPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="vehicles" element={<VehiclesPage />} />
        <Route
          path="payments"
          element={
            <RequireRole allowedRoles={["SUPER_ADMIN"]}>
              <PaymentsPage />
            </RequireRole>
          }
        />
        <Route
          path="wallets"
          element={
            <RequireRole allowedRoles={["SUPER_ADMIN"]}>
              <WalletsPage />
            </RequireRole>
          }
        />
        <Route
          path="offers"
          element={
            <RequireRole allowedRoles={["SUPER_ADMIN"]}>
              <OffersPage />
            </RequireRole>
          }
        />
        <Route path="ride-history" element={<RideHistoryPage />} />
        <Route
          path="reports"
          element={
            <RequireRole allowedRoles={["SUPER_ADMIN"]}>
              <ReportsPage />
            </RequireRole>
          }
        />
        <Route path="settings" element={<SettingsPage />} />

        {/* Friendly aliases for legacy/SP alert links */}
        <Route path="admin/drivers/kyc" element={<Navigate to="/driver-kyc" replace />} />
        <Route path="drivers/kyc" element={<Navigate to="/driver-kyc" replace />} />
        <Route path="admin/drivers/:id/documents" element={<RedirectToDriverDocs />} />
        <Route path="admin/rides" element={<Navigate to="/trip-management" replace />} />
        <Route
          path="admin/payments"
          element={
            <RequireRole allowedRoles={["SUPER_ADMIN"]}>
              <Navigate to="/payments" replace />
            </RequireRole>
          }
        />
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
