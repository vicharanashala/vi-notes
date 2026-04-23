import { ProtectedRoute } from "@/auth/AuthRouteGuards";
import { RouteErrorBoundary } from "@/components/ErrorBoundary";
import RootLayout from "@/layouts/RootLayout";
import { lazy } from "react";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";

const Landing = lazy(() => import("./pages/Landing"));
const SignUp = lazy(() => import("./pages/SignUp"));
const SignIn = lazy(() => import("./pages/SignIn"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const EditNote = lazy(() => import("./pages/EditNote"));

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: "/", element: <Landing /> },
      {
        path: "/signin",
        element: <SignIn />,
      },
      {
        path: "/signup",
        element: <SignUp />,
      },

      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "/profile",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: "/notes/edit/:noteId",
        element: (
          <ProtectedRoute>
            <EditNote />
          </ProtectedRoute>
        ),
      },

      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
