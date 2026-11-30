import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "../../Animations/gsapSetup";
import Poster from "../../common/Poster";

// Eight heroes around the Doomsday poster, like a Gallery Edition comic grid.
const GRID_IDS = ["thor", "sam", "shuri", "loki", "center", "yelena", "reed", "xavier", "bucky"];

/*
 * Tiles fly in from the center out, the Memphis shapes float, and scrolling
 * past tips the whole grid back in 3D.
 */
function GalleryGrid({ heroes, doomsday }) {
  const scope = useRef(null);

  const tiles = GRID_IDS.map((id) => {
    if (id === "center") {
      return { id, center: true };
    }
    return { id, hero: heroes.find((hero) => hero.id === id) };
  }).filter((tile) => tile.center || tile.hero);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        gsap.from(".dashboard-gallery__tile", {
          scale: 0.5,
          rotation: () => gsap.utils.random(-14, 14),
          autoAlpha: 0,
          duration: 0.9,
          ease: "back.out(1.6)",
          stagger: { grid: [3, 3], from: "center", amount: 0.6 },
          delay: 0.3,
          clearProps: "transform",
        });

        gsap.from(".dashboard-gallery__shape", {
          scale: 0,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "back.out(2)",
          delay: 1,
        });

        gsap.to(".dashboard-gallery__shape", {
          y: (index) => (index % 2 === 0 ? -14 : 14),
          rotation: (index) => (index % 2 === 0 ? 8 : -8),
          duration: 3.2,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 1.8,
        });

        gsap.to(".dashboard-gallery__grid", {
          rotationX: 22,
          rotationZ: -3,
          scale: 0.92,
          ease: "none",
          scrollTrigger: {
            trigger: scope.current,
            start: "top 15%",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      });

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      className="dashboard-gallery"
      aria-label="Doomsday cast grid"
    >
      <span
        className="dashboard-gallery__shape dashboard-gallery__shape--dots"
        aria-hidden="true"
      />
      <span
        className="dashboard-gallery__shape dashboard-gallery__shape--triangle"
        aria-hidden="true"
      />
      <svg
        className="dashboard-gallery__shape dashboard-gallery__shape--squiggle"
        viewBox="0 0 120 40"
        aria-hidden="true"
      >
        <path d="M4 30 Q19 4 34 20 T64 20 T94 20 T116 12" />
      </svg>
      <span
        className="dashboard-gallery__shape dashboard-gallery__shape--ring"
        aria-hidden="true"
      />

      <div className="dashboard-gallery__grid">
        {tiles.map((tile) => {
          if (tile.center) {
            return (
              <figure
                key="center"
                className="dashboard-gallery__tile dashboard-gallery__tile--center"
              >
                <Poster
                  item={doomsday}
                  size="large"
                />
              </figure>
            );
          }

          return (
            <figure
              key={tile.id}
              className="dashboard-gallery__tile"
              style={{ "--tile": tile.hero.palette[0] }}
            >
              <Poster
                item={tile.hero}
                size="portrait"
              />
              <figcaption className="dashboard-gallery__caption">{tile.hero.name}</figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

export default GalleryGrid;
