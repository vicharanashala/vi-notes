import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom";

// For react-router route-level errors
export function RouteErrorBoundary() {
  const error = useRouteError();

  const title = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText}`
    : "Something went wrong";

  const message = isRouteErrorResponse(error)
    ? (error.data as string)
    : error instanceof Error
      ? error.message
      : "An unexpected error occurred.";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs text-secondary uppercase tracking-widest mb-4">— Error</p>
      <h1 className="font-serif text-5xl font-bold text-text mb-3">{title}</h1>
      <p className="font-mono text-sm text-text-muted mb-10 max-w-sm">{message}</p>
      <Link
        to="/"
        className="font-mono text-sm px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
      >
        ← Go home
      </Link>
    </div>
  );
}
