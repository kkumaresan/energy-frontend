import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore.ts";
import { usePermission } from "../hooks/usePermission.ts";
import type { Role } from "../types/index.ts";

interface Props {
  children: React.ReactNode;
  minRole?: Role;
}

export function ProtectedRoute({ children, minRole = "viewer" }: Props) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const { hasRole } = usePermission();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!hasRole(minRole)) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
        <div className="text-4xl">🔒</div>
        <h2 className="text-xl font-semibold text-gray-800">Access Restricted</h2>
        <p className="text-gray-500 max-w-sm">
          You need the <strong>{minRole}</strong> role or higher to access this page.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
