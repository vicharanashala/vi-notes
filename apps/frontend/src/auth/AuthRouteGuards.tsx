import { Navigate, useLocation } from "react-router-dom";
import { useSession } from ".";

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export function ProtectedRoute({ children, redirectTo = "/signin" }: ProtectedRouteProps) {
  const { data, isPending, error } = useSession();
  const location = useLocation();

  const next = location.pathname + location.search;

  if (isPending) {
    return <p>Loading session...</p>;
  }

  if (error) {
    console.error("Error fetching session:", error);
    return <p>Error loading session. Please try again later.</p>;
  }

  const isAuthenticated = !!data?.user;

  if (!isAuthenticated) {
    const redirectUrl = `${redirectTo}?next=${encodeURIComponent(next)}`;
    return <Navigate to={redirectUrl} replace />;
  }

  return <>{children}</>;
}
