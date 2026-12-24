
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth, type UserRole } from "../../context/AuthContext";

type ProtectedRouteProps = {
  children: ReactNode;
  allowedRoles: UserRole[];
};

function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, loading } = useAuth();

  // Wait until the backend validates the saved session.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#21120D] text-[#F5E6D3]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#C99A5B] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm tracking-wide">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  // Redirect users who are not logged in.
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect users who do not have the required role.
  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={
          user.role === "Administrator"
            ? "/admin/dashboard"
            : "/staff/dashboard"
        }
        replace
      />
    );
  }

  return <>{children}</>;
}

export default ProtectedRoute;
