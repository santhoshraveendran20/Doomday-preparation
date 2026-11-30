import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  GUARD_KEY_PREFIX,
  LOCKOUT_MS,
  MAX_ATTEMPTS,
  REMEMBER_ME_MS,
  SESSION_KEY,
  SESSION_ONLY_MS,
  firstFailedPasswordRule,
} from "./authConfig";
import {
  createUser,
  findUser,
  normalizeUsername,
  readJson,
  removeKey,
  setPassword,
  verifyPassword,
  writeJson,
} from "./userStore";

/*
 * Who is signed in. Mounted in main.jsx so every page (and the router guard)
 * reads the same session.
 *
 * - "Remember me" keeps the session in localStorage for 7 days.
 * - Otherwise it lives in sessionStorage and ends when the tab is closed.
 * - Signing out in one tab signs out every open tab.
 * - Wrong passwords are counted per username; too many locks that username
 *   for a short while.
 */
const AuthContext = createContext(null);

/* ---------- session ---------- */

function isValidSession(session) {
  return Boolean(
    session &&
      typeof session.username === "string" &&
      typeof session.expiresAt === "number" &&
      session.expiresAt > Date.now() &&
      findUser(session.username),
  );
}

function loadSession() {
  const fromLocal = readJson(localStorage, SESSION_KEY);
  if (isValidSession(fromLocal)) {
    return fromLocal;
  }
  const fromSession = readJson(sessionStorage, SESSION_KEY);
  if (isValidSession(fromSession)) {
    return fromSession;
  }
  // Expired, broken or the account is gone — tidy up.
  clearSession();
  return null;
}

function clearSession() {
  removeKey(localStorage, SESSION_KEY);
  removeKey(sessionStorage, SESSION_KEY);
}

function randomToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function startSession(username, remember) {
  clearSession();
  const now = Date.now();
  const session = {
    username,
    token: randomToken(),
    remember: Boolean(remember),
    issuedAt: now,
    expiresAt: now + (remember ? REMEMBER_ME_MS : SESSION_ONLY_MS),
  };
  writeJson(remember ? localStorage : sessionStorage, SESSION_KEY, session);
  return session;
}

/* ---------- brute-force guard (per username) ---------- */

const guardKey = (username) => `${GUARD_KEY_PREFIX}${normalizeUsername(username)}`;

function readGuard(username) {
  const guard = readJson(localStorage, guardKey(username));
  if (guard && typeof guard.failures === "number") {
    return { failures: guard.failures, lockedUntil: guard.lockedUntil || 0 };
  }
  return { failures: 0, lockedUntil: 0 };
}

export function getLockRemainingMs(username) {
  if (!normalizeUsername(username)) {
    return 0;
  }
  return Math.max(0, readGuard(username).lockedUntil - Date.now());
}

function recordFailure(username) {
  const guard = readGuard(username);
  // A finished lockout starts a fresh round of attempts.
  const failures = guard.lockedUntil && guard.lockedUntil <= Date.now() ? 1 : guard.failures + 1;
  const next =
    failures >= MAX_ATTEMPTS
      ? { failures: 0, lockedUntil: Date.now() + LOCKOUT_MS }
      : { failures, lockedUntil: 0 };
  writeJson(localStorage, guardKey(username), next);
  return next;
}

function resetGuard(username) {
  removeKey(localStorage, guardKey(username));
}

/* ---------- provider ---------- */

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);
  // Why the last session ended ("expired" | "signedOut"), for the login notice.
  const [endReason, setEndReason] = useState(null);

  const logout = useCallback((reason = "signedOut") => {
    clearSession();
    setSession(null);
    setEndReason(reason);
  }, []);

  // Sign out automatically when the session runs out.
  useEffect(() => {
    if (!session) {
      return undefined;
    }
    const remaining = session.expiresAt - Date.now();
    // setTimeout overflows past ~24.8 days; sessions are far shorter than that.
    const timer = setTimeout(() => logout("expired"), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [session, logout]);

  // Keep tabs in sync: signing in/out in one tab updates the others.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === SESSION_KEY || event.key === null) {
        setSession(loadSession());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = useCallback(({ username, password, remember }) => {
    const name = normalizeUsername(username);
    const lockMs = getLockRemainingMs(name);
    if (lockMs > 0) {
      return { ok: false, reason: "locked", lockMs };
    }

    if (!verifyPassword(name, password)) {
      const guard = recordFailure(name);
      if (guard.lockedUntil) {
        return { ok: false, reason: "locked", lockMs: guard.lockedUntil - Date.now() };
      }
      return { ok: false, reason: "invalid", attemptsLeft: MAX_ATTEMPTS - guard.failures };
    }

    resetGuard(name);
    setSession(startSession(name, remember));
    setEndReason(null);
    return { ok: true };
  }, []);

  const register = useCallback(({ username, password, remember }) => {
    const failedRule = firstFailedPasswordRule(password);
    if (failedRule) {
      return { ok: false, field: "password", error: `Password needs: ${failedRule.label.toLowerCase()}.` };
    }
    const result = createUser({ username, password });
    if (!result.ok) {
      return result;
    }
    setSession(startSession(result.user.username, remember));
    setEndReason(null);
    return { ok: true, username: result.user.username };
  }, []);

  const changePassword = useCallback(
    ({ currentPassword, newPassword }) => {
      if (!session) {
        return { ok: false, error: "You are signed out. Sign in again first." };
      }
      if (!verifyPassword(session.username, currentPassword)) {
        return { ok: false, field: "currentPassword", error: "Current password is incorrect." };
      }
      const failedRule = firstFailedPasswordRule(newPassword);
      if (failedRule) {
        return { ok: false, field: "newPassword", error: `New password needs: ${failedRule.label.toLowerCase()}.` };
      }
      if (newPassword === currentPassword) {
        return { ok: false, field: "newPassword", error: "New password must be different from the current one." };
      }
      setPassword(session.username, newPassword);
      return { ok: true };
    },
    [session],
  );

  const value = useMemo(
    () => ({
      user: session ? { username: session.username } : null,
      isAuthenticated: Boolean(session),
      session,
      endReason,
      login,
      register,
      logout,
      changePassword,
    }),
    [session, endReason, login, register, logout, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
