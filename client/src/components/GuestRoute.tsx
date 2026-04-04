import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

interface Props {
  children: React.ReactNode;
}

// If already authenticated, redirect to dashboard instead of showing login/register
export default function GuestRoute({ children }: Props) {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) return null;

  return isAuthenticated ? <Navigate to="/editor" replace /> : <>{children}</>;
}
