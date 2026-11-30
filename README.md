# Doomsday Syllabus

A watch guide for **Avengers: Doomsday** (December 18, 2026): every film and series to watch, in order, as a checkbox tree and a watch-order flow. Click any title to see its cast and storyline.

## Run it

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production build in dist/
npm run lint
```

## Login

The app opens on a sign-in page. Initial account:

| Username | Password |
|---|---|
| `santhosh` | `Admin@123` |

- **Keep me signed in** keeps you logged in for 7 days; untick it and the session ends when the tab closes (or after 12 hours).
- Change the password from the account menu (top-right) → **Change password**. The new password is saved in this browser only.
- 5 wrong passwords in a row lock the form for 30 seconds.
- Forgot a changed password? Clear this site's data in the browser to go back to the initial one.

Login is front-end only (there is no server), so it keeps casual visitors out but is not real security. Settings live in `src/Components/Auth/authConfig.js`.

## Where things are

| What | Where |
|---|---|
| All content (movies, cast, storylines, tree, heroes, images) | `src/Components/common/mockdata.js` |
| Image URL helper (TMDB CDN) | `src/Components/common/images.js` |
| Pages | `src/Components/Pages/{Dashboard,Syllabus,Heroes,Doomsday,Login}` |
| Login / session / route guards | `src/Components/Auth/` |
| Scroll animations (GSAP + ScrollTrigger) | `src/Components/Animations/` |
| Themes: Iconic / Retro / Neon | `src/index.css` |

## Images

Posters, stills and cast photos are loaded from The Movie Database (TMDB) image CDN, so they need an internet connection. If one can't load, a drawn emblem is shown instead. To use your own image, put a file in `public/posters/` and set, for example, `poster: "/posters/iron-man.jpg"` in `mockdata.js`.

A fan-made study guide, not affiliated with Marvel Studios or Disney.
