import {
  DEFAULT_PASSWORD_HASH,
  DEFAULT_USERNAME,
  LEGACY_CREDENTIALS_KEY,
  LEGACY_WATCHED_KEY,
  USERNAME_RULE,
  USERS_KEY,
  WATCHED_KEY_PREFIX,
  hashPassword,
} from "./authConfig";

/*
 * Every account and every account's watch progress, kept in this browser's
 * localStorage. Plain functions (no React) so the auth context, the watch
 * progress context and the leaderboard can all share them.
 *
 *   doomsday-users                → [{ username, passwordHash, createdAt }]
 *   doomsday-watched::<username>  → { [movieId]: timestamp when ticked }
 */

/* ---------- storage helpers (storage can throw in private windows) ---------- */

export function readJson(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeJson(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore — the value just won't persist
  }
}

export function removeKey(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    // ignore
  }
}

export const normalizeUsername = (value) => String(value || "").trim().toLowerCase();

/* ---------- accounts ---------- */

function seedUsers() {
  // Carry over a password changed before multi-user accounts existed.
  const legacy = readJson(localStorage, LEGACY_CREDENTIALS_KEY);
  const passwordHash =
    legacy && legacy.username === DEFAULT_USERNAME && typeof legacy.passwordHash === "string"
      ? legacy.passwordHash
      : DEFAULT_PASSWORD_HASH;

  const users = [{ username: DEFAULT_USERNAME, passwordHash, createdAt: Date.now() }];
  writeJson(localStorage, USERS_KEY, users);
  removeKey(localStorage, LEGACY_CREDENTIALS_KEY);
  return users;
}

export function getUsers() {
  const saved = readJson(localStorage, USERS_KEY);
  if (Array.isArray(saved) && saved.length) {
    return saved.filter((user) => user && typeof user.username === "string" && typeof user.passwordHash === "string");
  }
  return seedUsers();
}

export function findUser(username) {
  const name = normalizeUsername(username);
  return getUsers().find((user) => user.username === name) || null;
}

export function verifyPassword(username, password) {
  const user = findUser(username);
  return Boolean(user && hashPassword(user.username, password) === user.passwordHash);
}

export function createUser({ username, password }) {
  const name = normalizeUsername(username);
  if (!USERNAME_RULE.pattern.test(name)) {
    return { ok: false, field: "username", error: USERNAME_RULE.message };
  }
  if (findUser(name)) {
    return { ok: false, field: "username", error: "That username is taken. Try another one." };
  }
  const users = getUsers();
  const user = { username: name, passwordHash: hashPassword(name, password), createdAt: Date.now() };
  writeJson(localStorage, USERS_KEY, [...users, user]);
  return { ok: true, user };
}

export function setPassword(username, password) {
  const name = normalizeUsername(username);
  const users = getUsers().map((user) =>
    user.username === name
      ? { ...user, passwordHash: hashPassword(name, password), passwordUpdatedAt: Date.now() }
      : user,
  );
  writeJson(localStorage, USERS_KEY, users);
}

/* ---------- watch progress ---------- */

export const watchedKey = (username) => `${WATCHED_KEY_PREFIX}${normalizeUsername(username)}`;

// Progress saved before accounts existed belongs to the original account.
function migrateLegacyWatched() {
  const legacy = readJson(localStorage, LEGACY_WATCHED_KEY);
  if (!legacy) {
    return;
  }
  const target = watchedKey(DEFAULT_USERNAME);
  if (!readJson(localStorage, target)) {
    writeJson(localStorage, target, legacy);
  }
  removeKey(localStorage, LEGACY_WATCHED_KEY);
}

export function readWatched(username) {
  migrateLegacyWatched();
  const parsed = readJson(localStorage, watchedKey(username));
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
}

export function writeWatched(username, watched) {
  writeJson(localStorage, watchedKey(username), watched);
}
