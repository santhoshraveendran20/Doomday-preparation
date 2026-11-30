import { sha256 } from "./sha256";

/*
 * Front-end only login settings.
 *
 * There is no server, so this is a "keep casual visitors out" gate, not real
 * security: anyone who opens dev tools can get past it. The password is
 * stored as a salted SHA-256 hash so it is not readable in the source.
 *
 * Initial account:  santhosh / Admin@123
 * The password can be changed from the account menu (top-right). The new one
 * is saved in this browser's localStorage. To go back to the initial
 * password, clear the site data for this app in the browser.
 */

export const DEFAULT_USERNAME = "santhosh";

// sha256("doomsday-syllabus::santhosh::Admin@123") — see hashPassword below.
export const DEFAULT_PASSWORD_HASH =
  "5896dff73113825b2949d84d662bb36ee2c5579bdf3a306ffe4d182ee761e377";

const SALT = "doomsday-syllabus";

export function hashPassword(username, password) {
  return sha256(`${SALT}::${username.trim().toLowerCase()}::${password}`);
}

// localStorage / sessionStorage keys
export const SESSION_KEY = "doomsday-session";
export const CREDENTIALS_KEY = "doomsday-credentials";
export const GUARD_KEY = "doomsday-login-guard";

// How long a login lasts.
export const REMEMBER_ME_MS = 7 * 24 * 60 * 60 * 1000; // 7 days, survives closing the browser
export const SESSION_ONLY_MS = 12 * 60 * 60 * 1000; // 12 hours, ends when the tab closes

// Brute-force guard: after this many wrong tries, wait before trying again.
export const MAX_ATTEMPTS = 5;
export const LOCKOUT_MS = 30 * 1000;

// Rules for a new password (change-password form).
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (value) => value.length >= 8 },
  { id: "letter", label: "A letter", test: (value) => /[A-Za-z]/.test(value) },
  { id: "number", label: "A number", test: (value) => /\d/.test(value) },
  { id: "symbol", label: "A symbol (e.g. @ # !)", test: (value) => /[^A-Za-z0-9]/.test(value) },
];
