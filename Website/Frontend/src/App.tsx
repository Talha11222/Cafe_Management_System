import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";

import LoginPage from "./pages/auth/login";
import ProtectedRoute from "./pages/auth/ProtectedRoute";

import HomePage from "./pages/public/HomePage";
import MenuPage from "./pages/public/MenuPage";
import AboutPage from "./pages/public/AboutPage";
import ServicesPage from "./pages/public/ServicesPage";
import ReviewsPage from "./pages/public/ReviewsPage";
import BlogPage from "./pages/public/BlogPage";
import ContactPage from "./pages/public/ContactPage";
import CheckoutPage from "./pages/checkout/CheckoutPage";

const StaffTablesPage = lazy(() => import("./pages/staff/StaffTablesPage"));
const StaffInventoryPage = lazy(() => import("./pages/staff/StaffInventoryPage"));
const StaffReservationsPage = lazy(() => import("./pages/staff/StaffReservationsPage"));
const StaffReportsPage = lazy(() => import("./pages/staff/StaffReportsPage"));
const StaffDashboardPage = lazy(() => import("./pages/staff/StaffDashboardPage"));
const StaffOrdersPage = lazy(() => import("./pages/staff/StaffOrdersPage"));
const StaffProfilePage = lazy(() => import("./pages/staff/StaffProfilePage"));
const StaffAIAssistantPage = lazy(() => import("./pages/staff/StaffAIAssistantPage"));

const AdminStaffPage = lazy(() => import("./pages/admin/AdminStaffPage"));
const AdminDashboardPage = lazy(() => import("./pages/admin/AdminDashboardPage"));
const AdminMenuPage = lazy(() => import("./pages/admin/AdminMenuPage"));
const AdminInventoryPage = lazy(() => import("./pages/admin/AdminInventoryPage"));
const AdminReservationsPage = lazy(() => import("./pages/admin/AdminReservationsPage"));
const AdminTablesPage = lazy(() => import("./pages/admin/AdminTablesPage"));
const AdminAIInsightsPage = lazy(() => import("./pages/admin/AdminAIInsightsPage"));

function PortalFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0D0907] text-sm text-[#B5A496]">
      Loading workspace...
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<PortalFallback />}>
      <Routes>
        {/* Public Customer-First Website */}
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />

        {/* Secondary Staff / Admin Portal Authentication */}
        <Route path="/login" element={<LoginPage />} />

        {/* Staff Dashboard */}
        <Route
          path="/staff/dashboard"
          element={
            <ProtectedRoute allowedRoles={["Staff"]}>
              <StaffDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/orders"
          element={
            <ProtectedRoute allowedRoles={["Staff"]}>
              <StaffOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/reports"
          element={
            <ProtectedRoute allowedRoles={["Staff"]}>
              <StaffReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/reservations"
          element={
            <ProtectedRoute allowedRoles={["Staff"]}>
              <StaffReservationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/inventory"
          element={
            <ProtectedRoute allowedRoles={["Staff"]}>
              <StaffInventoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/profile"
          element={
            <ProtectedRoute allowedRoles={["Staff"]}>
              <StaffProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/tables"
          element={
            <ProtectedRoute allowedRoles={["Staff"]}>
              <StaffTablesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/ai-assistant"
          element={
            <ProtectedRoute allowedRoles={["Staff"]}>
              <StaffAIAssistantPage />
            </ProtectedRoute>
          }
        />

        {/* Administrator Dashboard */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["Administrator"]}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/menu"
          element={
            <ProtectedRoute allowedRoles={["Administrator"]}>
              <AdminMenuPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/inventory"
          element={
            <ProtectedRoute allowedRoles={["Administrator"]}>
              <AdminInventoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute allowedRoles={["Administrator"]}>
              <AdminStaffPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reservations"
          element={
            <ProtectedRoute allowedRoles={["Administrator"]}>
              <AdminReservationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tables"
          element={
            <ProtectedRoute allowedRoles={["Administrator"]}>
              <AdminTablesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/ai-insights"
          element={
            <ProtectedRoute allowedRoles={["Administrator"]}>
              <AdminAIInsightsPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Suspense>
  );
}

export default App;
