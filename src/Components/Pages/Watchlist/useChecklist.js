import { useEffect, useState } from "react";
import { useAuth } from "../../Auth/AuthContext";
import { normalizeUsername, readJson, writeJson } from "../../Auth/userStore";

/*
 * Ticks for the complete watchlist, saved per account in localStorage:
 *
 *   doomsday-checklist::<username>  → { [itemId]: timestamp when ticked }
 *
 * Kept apart from the syllabus progress on purpose, so this long list
 * doesn't change the Essentials bar or the leaderboard.
 */
const KEY_PREFIX = "doomsday-checklist::";

const keyFor = (username) => `${KEY_PREFIX}${normalizeUsername(username)}`;

function read(username) {
  if (!username) {
    return {};
  }
  const saved = readJson(localStorage, keyFor(username));
  return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
}

export function useChecklist() {
  const { user } = useAuth();
  const owner = user?.username || null;

  const [state, setState] = useState(() => ({ owner, checked: read(owner) }));

  // Switched account: load that account's ticks.
  if (state.owner !== owner) {
    setState({ owner, checked: read(owner) });
  }

  useEffect(() => {
    if (state.owner) {
      writeJson(localStorage, keyFor(state.owner), state.checked);
    }
  }, [state]);

  const update = (change) => {
    setState((previous) => ({ ...previous, checked: change(previous.checked) }));
  };

  const { checked } = state;

  return {
    checked,
    isChecked: (id) => Boolean(checked[id]),
    toggle: (id) =>
      update((previous) => {
        const next = { ...previous };
        if (next[id]) {
          delete next[id];
        } else {
          next[id] = Date.now();
        }
        return next;
      }),
    setMany: (ids, isOn) =>
      update((previous) => {
        const next = { ...previous };
        const now = Date.now();
        ids.forEach((id) => {
          if (isOn) {
            next[id] = next[id] || now;
          } else {
            delete next[id];
          }
        });
        return next;
      }),
    reset: () => update(() => ({})),
  };
}
