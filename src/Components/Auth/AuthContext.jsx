import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  CREDENTIALS_KEY,
  DEFAULT_PASSWORD_HASH,
  DEFAULT_USERNAME,
  GUARD_KEY,
  LOCKOUT_MS,
  MAX_ATTEMPTS,
  PASSWORD_RULES,
  REMEMBER_ME_MS,
  SESSION_KEY,
  SESSION_ONLY_MS,
  hashPassword,
} from "./authConfig";

/*
 * Who is signed in. Mounted in main.jsx so every page (and the router guard)
 * reads the same session.
 *
 * - "Remember me" keeps the session in localStorage for 7 days.
 * - Otherwise it lives in sessionStorage and ends when the tab is closed.
 * - Signing out in one tab signs out every open tab.
 * - Wrong passwords are counted; too many locks the form for a short while.
 */
const AuthContext = createContext(null);

/* ---------- storage helpers (storage can throw in private windows) ---------- */

function readJson(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore — the value just won't persist
  }
}

function removeKey(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    // ignore
  }
}

function getCredentials() {
  const saved = readJson(localStorage, CREDENTIALS_KEY);
  if (saved && typeof saved.username === "string" && typeof saved.passwordHash === "string") {
    return saved;
  }
  return { username: DEFAULT_USERNAME, passwordHash: DEFAULT_PASSWORD_HASH };
}

function isValidSession(session) {
  return Boolean(
    session &&
      typeof session.username === "string" &&
      typeof session.expiresAt === "number" &&
      session.expiresAt > Date.now(),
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
  // Expired or broken — tidy up.
  removeKey(localStorage, SESSION_KEY);
  removeKey(sessionStorage, SESSION_KEY);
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

/* ---------- brute-force guard ---------- */

function readGuard() {
  const guard = readJson(localStorage, GUARD_KEY);
  if (guard && typeof guard.failures === "number") {
    return { failures: guard.failures, lockedUntil: guard.lockedUntil || 0 };
  }
  return { failures: 0, lockedUntil: 0 };
}

export function getLockRemainingMs() {
  return Math.max(0, readGuard().lockedUntil - Date.now());
}

function recordFailure() {
  const guard = readGuard();
  // A finished lockout starts a fresh round of attempts.
  const failures = guard.lockedUntil && guard.lockedUntil <= Date.now() ? 1 : guard.failures + 1;
  const next =
    failures >= MAX_ATTEMPTS
      ? { failures: 0, lockedUntil: Date.now() + LOCKOUT_MS }
      : { failures, lockedUntil: 0 };
  writeJson(localStorage, GUARD_KEY, next);
  return next;
}

function resetGuard() {
  removeKey(localStorage, GUARD_KEY);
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
    const lockMs = getLockRemainingMs();
    if (lockMs > 0) {
      return { ok: false, reason: "locked", lockMs };
    }

    const credentials = getCredentials();
    const typedName = username.trim().toLowerCase();
    const matches =
      typedName === credentials.username.toLowerCase() &&
      hashPassword(typedName, password) === credentials.passwordHash;

    if (!matches) {
      const guard = recordFailure();
      if (guard.lockedUntil) {
        return { ok: false, reason: "locked", lockMs: guard.lockedUntil - Date.now() };
      }
      return { ok: false, reason: "invalid", attemptsLeft: MAX_ATTEMPTS - guard.failures };
    }

    resetGuard();
    clearSession();
    const now = Date.now();
    const next = {
      username: credentials.username,
      token: randomToken(),
      remember: Boolean(remember),
      issuedAt: now,
      expiresAt: now + (remember ? REMEMBER_ME_MS : SESSION_ONLY_MS),
    };
    writeJson(remember ? localStorage : sessionStorage, SESSION_KEY, next);
    setSession(next);
    setEndReason(null);
    return { ok: true };
  }, []);

  const changePassword = useCallback(
    ({ currentPassword, newPassword }) => {
      if (!session) {
        return { ok: false, error: "You are signed out. Sign in again first." };
      }
      const credentials = getCredentials();
      if (hashPassword(credentials.username, currentPassword) !== credentials.passwordHash) {
        return { ok: false, field: "currentPassword", error: "Current password is incorrect." };
      }
      const failedRule = PASSWORD_RULES.find((rule) => !rule.test(newPassword));
      if (failedRule) {
        return { ok: false, field: "newPassword", error: `New password needs: ${failedRule.label.toLowerCase()}.` };
      }
      if (newPassword === currentPassword) {
        return { ok: false, field: "newPassword", error: "New password must be different from the current one." };
      }
      writeJson(localStorage, CREDENTIALS_KEY, {
        username: credentials.username,
        passwordHash: hashPassword(credentials.username, newPassword),
        updatedAt: Date.now(),
      });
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
      logout,
      changePassword,
    }),
    [session, endReason, login, logout, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
