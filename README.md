# Doomsday Syllabus

A watch guide for **Avengers: Doomsday** (December 18, 2026): every film and series to watch, in order, as a checkbox tree and a watch-order flow. Click any title to see its cast and storyline.

## Run it

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production build in dist/
npm run lint
```

## Where things are

| What | Where |
|---|---|
| All content (movies, cast, storylines, tree, heroes, images) | `src/Components/common/mockdata.js` |
| Image URL helper (TMDB CDN) | `src/Components/common/images.js` |
| Pages | `src/Components/Pages/{Dashboard,Syllabus,Heroes,Doomsday}` |
| Scroll animations (GSAP + ScrollTrigger) | `src/Components/Animations/` |
| Themes: Iconic / Retro / Neon | `src/index.css` |

## Images

Posters, stills and cast photos are loaded from The Movie Database (TMDB) image CDN, so they need an internet connection. If one can't load, a drawn emblem is shown instead. To use your own image, put a file in `public/posters/` and set, for example, `poster: "/posters/iron-man.jpg"` in `mockdata.js`.

A fan-made study guide, not affiliated with Marvel Studios or Disney.
