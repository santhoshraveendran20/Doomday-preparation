import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "../Auth/AuthContext";
import { readWatched, writeWatched } from "../Auth/userStore";

/*
 * Which titles the signed-in viewer has ticked off. Lives in a context
 * (mounted in main.jsx, inside AuthProvider) so the tree, the flow, the detail
 * drawer, the dashboard and the leaderboard all read the same ticks.
 *
 * Each account has its own progress in localStorage. A tick stores the time
 * it was made, so the leaderboard can break ties by who got there first.
 */
const WatchProgressContext = createContext(null);

export function WatchProgressProvider({ children }) {
  const { user } = useAuth();
  const owner = user?.username || null;

  const [progress, setProgress] = useState(() => ({
    owner,
    watched: owner ? readWatched(owner) : {},
  }));

  // Switched account (sign in / out): load that account's ticks.
  if (progress.owner !== owner) {
    setProgress({ owner, watched: owner ? readWatched(owner) : {} });
  }

  const { watched } = progress;

  useEffect(() => {
    if (progress.owner) {
      writeWatched(progress.owner, progress.watched);
    }
  }, [progress]);

  const value = useMemo(() => {
    const update = (change) => {
      setProgress((previous) => ({ ...previous, watched: change(previous.watched) }));
    };

    const isWatched = (id) => Boolean(watched[id]);

    const toggleWatched = (id) => {
      update((previous) => {
        const next = { ...previous };
        if (next[id]) {
          delete next[id];
        } else {
          next[id] = Date.now();
        }
        return next;
      });
    };

    const setManyWatched = (ids, isOn) => {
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
      });
    };

    const resetWatched = () => {
      update(() => ({}));
    };

    return {
      watched,
      isWatched,
      toggleWatched,
      setManyWatched,
      resetWatched,
    };
  }, [watched]);

  return (
    <WatchProgressContext.Provider value={value}>
      {children}
    </WatchProgressContext.Provider>
  );
}

export function useWatchProgress() {
  return useContext(WatchProgressContext);
}
