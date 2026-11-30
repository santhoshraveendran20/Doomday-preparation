import { createContext, useContext, useEffect, useMemo, useState } from "react";

/*
 * Which titles the viewer has ticked off. Lives in a context (mounted in
 * main.jsx) so the tree, the flow, the detail drawer and the dashboard all
 * read the same ticks. Saved to localStorage so it survives a reload.
 */
const STORAGE_KEY = "doomsday-watched";
const WatchProgressContext = createContext(null);

function loadWatched() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

export function WatchProgressProvider({ children }) {
  const [watched, setWatched] = useState(loadWatched);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watched));
    } catch {
      // ignore — progress just won't persist
    }
  }, [watched]);

  const value = useMemo(() => {
    const isWatched = (id) => Boolean(watched[id]);

    const toggleWatched = (id) => {
      setWatched((previous) => {
        const next = { ...previous };
        if (next[id]) {
          delete next[id];
        } else {
          next[id] = true;
        }
        return next;
      });
    };

    const setManyWatched = (ids, isOn) => {
      setWatched((previous) => {
        const next = { ...previous };
        ids.forEach((id) => {
          if (isOn) {
            next[id] = true;
          } else {
            delete next[id];
          }
        });
        return next;
      });
    };

    const resetWatched = () => {
      setWatched({});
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
