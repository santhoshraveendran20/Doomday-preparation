import { ACTOR_PHOTOS } from "./mockdata";

/*
 * Turns an image value from mockdata.js into a URL.
 * - a bare file name ("abc.jpg") → TMDB image CDN at the requested size
 * - a path or URL ("/posters/x.jpg", "https://…") → used as-is
 *
 * TMDB sizes used here:
 *   posters   w92 (thumb) · w342 (card) · w500 (large)
 *   backdrops w780 · w1280
 *   profiles  w185 (avatar) · h632 (portrait)
 */
const TMDB_BASE = "https://image.tmdb.org/t/p";

export function imageUrl(value, size = "w342") {
  if (!value) {
    return null;
  }
  if (value.includes("/")) {
    return value;
  }
  return `${TMDB_BASE}/${size}/${value}`;
}

export function actorPhoto(name, size = "w185") {
  return imageUrl(ACTOR_PHOTOS[name], size);
}
