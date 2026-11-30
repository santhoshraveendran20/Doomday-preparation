import { sha256 } from "./sha256";

/*
 * Front-end only login settings.
 *
 * There is no server: accounts, passwords (as salted SHA-256 hashes) and
 * watch progress are saved in this browser's localStorage. That keeps casual
 * visitors out, but it is not real security, and the leaderboard only shows
 * accounts created in the same browser.
 *
 * Initial account:  santhosh / Admin@123
 * Anyone can create more accounts from the login page ("Create account").
 * To wipe all accounts and start over, clear the site data in the browser.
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
export const USERS_KEY = "doomsday-users";
export const WATCHED_KEY_PREFIX = "doomsday-watched::";
export const GUARD_KEY_PREFIX = "doomsday-login-guard::";
// Keys from the single-account version, migrated on first load.
export const LEGACY_CREDENTIALS_KEY = "doomsday-credentials";
export const LEGACY_WATCHED_KEY = "doomsday-watched";

// How long a login lasts.
export const REMEMBER_ME_MS = 7 * 24 * 60 * 60 * 1000; // 7 days, survives closing the browser
export const SESSION_ONLY_MS = 12 * 60 * 60 * 1000; // 12 hours, ends when the tab closes

// Brute-force guard (per username): after this many wrong tries, wait.
export const MAX_ATTEMPTS = 5;
export const LOCKOUT_MS = 30 * 1000;

export const USERNAME_RULE = {
  pattern: /^[a-z0-9_.]{3,20}$/,
  message: "Use 3–20 characters: letters, numbers, _ or .",
};

// Rules for a new password (sign-up and change-password forms).
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (value) => value.length >= 8 },
  { id: "letter", label: "A letter", test: (value) => /[A-Za-z]/.test(value) },
  { id: "number", label: "A number", test: (value) => /\d/.test(value) },
  { id: "symbol", label: "A symbol (e.g. @ # !)", test: (value) => /[^A-Za-z0-9]/.test(value) },
];

export function firstFailedPasswordRule(value) {
  return PASSWORD_RULES.find((rule) => !rule.test(value)) || null;
}
