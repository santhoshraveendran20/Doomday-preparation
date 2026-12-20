/*
 * watchlistData.js — the complete Marvel watch order checklist.
 *
 * Sections → groups → titles. A title is a plain string (a film) or
 * [title, kind]. A section without groups lists its titles directly.
 * Ids are built from the section, group and title, so the order of the
 * lists can change without losing anyone's ticks.
 *
 * Artwork: a title that is also in common/mockdata.js borrows that movie's
 * poster, year, runtime and director. Every other title takes its poster
 * and one-line description from watchlistPosters.js.
 */
import { movies } from "../../common/mockdata";
import { formatRuntime } from "../../common/format";
import { WATCHLIST_POSTERS } from "./watchlistPosters";

export const KIND_LABELS = {
  movie: "Film",
  series: "Series",
  special: "Special",
  animated: "Animated",
  short: "One-Shot",
};

const SECTIONS = [
  {
    key: "infinity",
    title: "Infinity Saga",
    subtitle: "Phases 1, 2 and 3 · The Avengers and the Infinity Stones",
    groups: [
      {
        key: "phase-1",
        title: "Phase 1",
        subtitle: "The beginning",
        items: [
          "Captain America: The First Avenger",
          "Captain Marvel",
          "Iron Man",
          "Iron Man 2",
          "The Incredible Hulk",
          "Thor",
          "The Avengers",
        ],
      },
      {
        key: "phase-2",
        title: "Phase 2",
        subtitle: "The Avengers continue",
        items: [
          "Iron Man 3",
          "Thor: The Dark World",
          "Captain America: The Winter Soldier",
          "Guardians of the Galaxy",
          "Guardians of the Galaxy Vol. 2",
          "Avengers: Age of Ultron",
          "Ant-Man",
        ],
      },
      {
        key: "phase-3",
        title: "Phase 3",
        subtitle: "The road to Infinity War",
        note: "Watch the Ant-Man and the Wasp mid-credit scene only after Infinity War.",
        items: [
          "Captain America: Civil War",
          "Black Widow",
          "Black Panther",
          "Spider-Man: Homecoming",
          "Doctor Strange",
          "Thor: Ragnarok",
          "Ant-Man and the Wasp",
          "Avengers: Infinity War",
          "Avengers: Endgame",
        ],
      },
    ],
  },
  {
    key: "multiverse",
    title: "Multiverse Saga",
    subtitle: "Phases 4, 5 and 6 · The road to Avengers: Doomsday",
    note: "Release and story placement can differ, especially for multiverse stories. This is a viewing roadmap, not a strict timeline.",
    groups: [
      {
        key: "phase-4",
        title: "Phase 4",
        subtitle: "New heroes, new worlds",
        items: [
          ["WandaVision", "series"],
          ["The Falcon and the Winter Soldier", "series"],
          ["Loki – Season 1", "series"],
          "Shang-Chi and the Legend of the Ten Rings",
          "Eternals",
          "Spider-Man: Far From Home",
          "Spider-Man: No Way Home",
          "Doctor Strange in the Multiverse of Madness",
          ["Hawkeye", "series"],
          ["Moon Knight", "series"],
          "Black Panther: Wakanda Forever",
          ["She-Hulk: Attorney at Law", "series"],
          ["Ms. Marvel", "series"],
          ["Werewolf by Night", "special"],
          ["The Guardians of the Galaxy Holiday Special", "special"],
        ],
      },
      {
        key: "phase-5",
        title: "Phase 5",
        subtitle: "Kang and the multiverse",
        items: [
          "Ant-Man and the Wasp: Quantumania",
          "Guardians of the Galaxy Vol. 3",
          ["Secret Invasion", "series"],
          "The Marvels",
          ["Loki – Season 2", "series"],
          ["Echo", "series"],
          "Deadpool & Wolverine",
          ["Agatha All Along", "series"],
        ],
      },
      {
        key: "phase-6",
        title: "Phase 6",
        subtitle: "Towards Doomsday",
        items: [
          "Captain America: Brave New World",
          ["Daredevil: Born Again – Season 1", "series"],
          "Thunderbolts*",
          "The Fantastic Four: First Steps",
          ["Ironheart", "series"],
          ["Eyes of Wakanda", "animated"],
          ["Wonder Man", "series"],
          ["Daredevil: Born Again – Season 2", "series"],
          ["The Punisher: One Last Kill", "special"],
          "Avengers: Doomsday",
        ],
      },
    ],
  },
  {
    key: "series",
    title: "Marvel Series",
    subtitle: "Netflix, ABC, Hulu, Freeform and animated shows",
    note: "The animated shows explore alternate timelines or separate continuities. Not all of them are part of the main MCU timeline.",
    groups: [
      {
        key: "netflix",
        title: "Netflix / Defenders",
        subtitle: "Watch in this order",
        items: [
          ["Daredevil – Season 1", "series"],
          ["Jessica Jones – Season 1", "series"],
          ["Daredevil – Season 2", "series"],
          ["Luke Cage – Season 1", "series"],
          ["Iron Fist – Season 1", "series"],
          ["The Defenders", "series"],
          ["The Punisher – Season 1", "series"],
          ["Jessica Jones – Season 2", "series"],
          ["Luke Cage – Season 2", "series"],
          ["Iron Fist – Season 2", "series"],
          ["Daredevil – Season 3", "series"],
          ["The Punisher – Season 2", "series"],
          ["Jessica Jones – Season 3", "series"],
        ],
      },
      {
        key: "live-action",
        title: "Other live-action series",
        subtitle: "S.H.I.E.L.D., Agent Carter and more",
        items: [
          ["Marvel's Agents of S.H.I.E.L.D. – Seasons 1–7", "series"],
          ["Agent Carter – Season 1", "series"],
          ["Agent Carter – Season 2", "series"],
          ["Inhumans", "series"],
          ["Cloak & Dagger – Season 1", "series"],
          ["Cloak & Dagger – Season 2", "series"],
          ["Runaways – Season 1", "series"],
          ["Runaways – Season 2", "series"],
          ["Runaways – Season 3", "series"],
        ],
      },
      {
        key: "animated",
        title: "Animated series",
        subtitle: "Alternate timelines and other continuities",
        items: [
          ["What If...? – Season 1", "animated"],
          ["What If...? – Season 2", "animated"],
          ["What If...? – Season 3", "animated"],
          ["I Am Groot – Season 1", "animated"],
          ["I Am Groot – Season 2", "animated"],
          ["X-Men '97 – Season 1", "animated"],
          ["Your Friendly Neighborhood Spider-Man – Season 1", "animated"],
          ["Marvel Zombies – Season 1", "animated"],
        ],
      },
    ],
  },
  {
    key: "one-shots",
    title: "Marvel One-Shots",
    subtitle: "Short films between the movies",
    items: [
      ["The Consultant", "short"],
      ["A Funny Thing Happened on the Way to Thor's Hammer", "short"],
      ["Item 47", "short"],
      ["Agent Carter (short film)", "short"],
      ["All Hail the King", "short"],
      ["Team Thor: Part 1", "short"],
      ["Team Thor: Part 2", "short"],
      ["Team Darryl", "short"],
    ],
  },
  {
    key: "legacy",
    title: "Earlier Marvel Universes",
    subtitle: "Not the original MCU timeline, but key for the multiverse",
    groups: [
      {
        key: "x-men",
        title: "X-Men franchise",
        subtitle: "Fox, 2000–2020",
        items: [
          "X-Men",
          "X2: X-Men United",
          "X-Men: The Last Stand",
          "X-Men Origins: Wolverine",
          "X-Men: First Class",
          "The Wolverine",
          "X-Men: Days of Future Past",
          "X-Men: Apocalypse",
          "Logan",
          "Dark Phoenix",
          "The New Mutants",
          "Deadpool",
          "Deadpool 2",
        ],
      },
      {
        key: "spider-man",
        title: "Earlier Spider-Man films",
        subtitle: "Raimi and Webb",
        items: [
          "Spider-Man",
          "Spider-Man 2",
          "Spider-Man 3",
          "The Amazing Spider-Man",
          "The Amazing Spider-Man 2",
        ],
      },
      {
        key: "fantastic-four",
        title: "Earlier Fantastic Four films",
        subtitle: "2005–2015",
        items: [
          "Fantastic Four (2005)",
          "Fantastic Four: Rise of the Silver Surfer",
          "Fantastic Four (2015)",
        ],
      },
      {
        key: "other",
        title: "Other Marvel franchises",
        subtitle: "Blade, Ghost Rider, Punisher, Elektra",
        items: [
          "Blade",
          "Blade II",
          "Blade: Trinity",
          "Ghost Rider",
          "Ghost Rider: Spirit of Vengeance",
          "The Punisher (2004)",
          "Punisher: War Zone",
          "Elektra",
        ],
      },
    ],
  },
];

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// "Loki — Season 1" and "Loki – Season 1" should match, so compare loosely.
const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const MOVIES_BY_TITLE = {};
movies.forEach((movie) => {
  MOVIES_BY_TITLE[normalize(movie.title)] = movie;
});

// Poster, palette, emblem and the grey line under the title.
function artworkFor(id, title) {
  const movie = MOVIES_BY_TITLE[normalize(title)];
  if (movie) {
    return {
      poster: movie.poster,
      palette: movie.palette,
      emblem: movie.emblem,
      meta: [movie.year, formatRuntime(movie.runtime, movie.type), movie.director].filter(Boolean).join(" · "),
    };
  }
  const extra = WATCHLIST_POSTERS[id] || {};
  return { poster: extra.poster || null, meta: extra.about || "" };
}

// Turns SECTIONS into { tree, itemsById } in the shape the tree renders.
function build() {
  const itemsById = {};

  const makeItems = (prefix, list, counter) =>
    list.map((entry) => {
      const [title, kind] = Array.isArray(entry) ? entry : [entry, "movie"];
      const id = `${prefix}--${slug(title)}`;
      counter.value += 1;
      itemsById[id] = { id, title, kind, order: counter.value, ...artworkFor(id, title) };
      return id;
    });

  const tree = SECTIONS.map((section) => {
    const counter = { value: 0 };
    const node = {
      id: section.key,
      title: section.title,
      subtitle: section.subtitle,
      note: section.note,
    };
    if (section.groups) {
      node.children = section.groups.map((group) => ({
        id: `${section.key}-${group.key}`,
        title: group.title,
        subtitle: group.subtitle,
        note: group.note,
        itemIds: makeItems(`${section.key}-${group.key}`, group.items, counter),
      }));
    } else {
      node.itemIds = makeItems(section.key, section.items, counter);
    }
    return node;
  });

  return { tree, itemsById };
}

export const { tree: watchlistTree, itemsById: watchlistItems } = build();

// Every section and group id, so the tree can start fully expanded.
export const ALL_WATCHLIST_GROUP_IDS = watchlistTree.flatMap((section) => [
  section.id,
  ...(section.children || []).map((group) => group.id),
]);

export const WATCHLIST_TOTAL = Object.keys(watchlistItems).length;
