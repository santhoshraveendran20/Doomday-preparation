# Doomsday Syllabus

A watch guide for **Avengers: Doomsday** (December 18, 2026): every film and series to watch, in order, as a checkbox tree and a watch-order flow. Click any title to see its cast and storyline.

## Run it

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production build in dist/
npm run lint
```

## Accounts, login & leaderboard

The app opens on a sign-in page. Initial account:

| Username | Password |
|---|---|
| `santhosh` | `Admin@123` |

- **Create account** (tab on the sign-in page): pick a username (3–20 letters, numbers, `_` or `.`) and a password with at least 8 characters, a letter, a number and a symbol. You're signed in straight away.
- **Each account has its own watch progress.** Ticks made by one person don't show up for another.
- **Leaderboard** (sidebar → Leaderboard): everyone ranked by titles watched. Ties go to more hours watched, then to whoever got there first. Shows your rank, a top-3 podium and the full table.
- **Keep me signed in** keeps you logged in for 7 days; untick it and the session ends when the tab closes (or after 12 hours).
- Change your password from the account menu (top-right) → **Change password**.
- 5 wrong passwords in a row lock that username for 30 seconds.
- To wipe all accounts and progress, clear this site's data in the browser.

Everything is front-end only (no server): accounts, password hashes and progress are saved in the browser's localStorage. So the leaderboard shows the accounts created **in the same browser on the same device**, and it keeps casual visitors out but is not real security. To share one leaderboard across different phones/computers, the accounts and progress would need to move to a backend (e.g. Supabase or Firebase). Settings live in `src/Components/Auth/authConfig.js`.

## Where things are

| What | Where |
|---|---|
| All content (movies, cast, storylines, tree, heroes, images) | `src/Components/common/mockdata.js` |
| Image URL helper (TMDB CDN) | `src/Components/common/images.js` |
| Pages | `src/Components/Pages/{Dashboard,Syllabus,Heroes,Doomsday,Leaderboard,Login}` |
| Accounts, login, session, route guards | `src/Components/Auth/` |
| Leaderboard ranking rules | `src/Components/Pages/Leaderboard/standings.js` |
| Scroll animations (GSAP + ScrollTrigger) | `src/Components/Animations/` |
| Themes: Iconic / Retro / Neon | `src/index.css` |

## Images

Posters, stills and cast photos are loaded from The Movie Database (TMDB) image CDN, so they need an internet connection. If one can't load, a drawn emblem is shown instead. To use your own image, put a file in `public/posters/` and set, for example, `poster: "/posters/iron-man.jpg"` in `mockdata.js`.

A fan-made study guide, not affiliated with Marvel Studios or Disney.
