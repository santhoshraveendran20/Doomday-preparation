import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

/*
 * Wrap private routes with <RequireAuth />. Signed-out visitors are sent to
 * /login, and the page they wanted is remembered so they land on it after
 * signing in.
 */
export function RequireAuth() {
  const { isAuthenticated, endReason } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, reason: endReason }}
      />
    );
  }
  return <Outlet />;
}

/* Wrap /login and /signup with <GuestOnly /> so signed-in users skip straight to the app. */
export function GuestOnly() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    return (
      <Navigate
        to={safeRedirect(location.state?.from)}
        replace
      />
    );
  }
  return <Outlet />;
}

// Only ever send people to a path inside this app, never back to /login or /signup.
export function safeRedirect(from) {
  const path = from?.pathname;
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//") || path === "/login" || path === "/signup") {
    return "/";
  }
  return `${path}${from.search || ""}${from.hash || ""}`;
}
