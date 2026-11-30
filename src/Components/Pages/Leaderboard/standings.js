import { movies } from "../../common/mockdata";
import { getUsers, readWatched } from "../../Auth/userStore";

/*
 * Builds the leaderboard from every account saved in this browser.
 *
 * Ranking:
 *   1. most titles watched
 *   2. then most hours watched
 *   3. then whoever reached that score first (earliest latest-tick)
 *   4. then oldest account
 */

const MOVIES_BY_ID = new Map(movies.map((movie) => [movie.id, movie]));
const ESSENTIAL_TOTAL = movies.filter((movie) => movie.priority === "essential").length;

function statsFor(user, watched) {
  let count = 0;
  let minutes = 0;
  let essentials = 0;
  let lastActive = 0;

  Object.entries(watched).forEach(([id, value]) => {
    const movie = MOVIES_BY_ID.get(id);
    if (!movie || !value) {
      return;
    }
    count += 1;
    minutes += movie.runtime || 0;
    if (movie.priority === "essential") {
      essentials += 1;
    }
    // Ticks saved before timestamps existed are stored as `true`.
    if (typeof value === "number" && value > lastActive) {
      lastActive = value;
    }
  });

  return {
    username: user.username,
    joinedAt: user.createdAt || 0,
    count,
    minutes,
    essentials,
    lastActive,
    percent: movies.length ? Math.round((count / movies.length) * 100) : 0,
  };
}

function compare(a, b) {
  if (b.count !== a.count) {
    return b.count - a.count;
  }
  if (b.minutes !== a.minutes) {
    return b.minutes - a.minutes;
  }
  // Earlier finish wins. Ticks from before timestamps existed count as 0,
  // which is right: they were made before any timestamped tick.
  if (a.lastActive !== b.lastActive) {
    return a.lastActive - b.lastActive;
  }
  if (a.joinedAt !== b.joinedAt) {
    return a.joinedAt - b.joinedAt;
  }
  return a.username.localeCompare(b.username);
}

/**
 * @param {string} currentUsername  signed-in user
 * @param {object} currentWatched   their live ticks (from context, fresher than storage)
 */
export function getStandings(currentUsername, currentWatched) {
  return getUsers()
    .map((user) => statsFor(user, user.username === currentUsername ? currentWatched : readWatched(user.username)))
    .sort(compare)
    .map((entry, index) => ({ ...entry, rank: index + 1, isYou: entry.username === currentUsername }));
}

export const TOTAL_TITLES = movies.length;
export const TOTAL_ESSENTIALS = ESSENTIAL_TOTAL;
