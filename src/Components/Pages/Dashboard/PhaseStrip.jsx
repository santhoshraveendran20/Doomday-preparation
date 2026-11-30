import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP, MOTION_OK } from "../../Animations/gsapSetup";
import Poster from "../../common/Poster";

/*
 * "The road so far": phases laid out side by side. On wide screens the
 * section pins under the topbar and vertical scrolling slides the panels
 * sideways. On phones (or with reduced motion) it's a normal swipeable row.
 *
 * The pinned element is wrapped in a plain div on purpose: GSAP moves the
 * pinned node into a spacer, and React must still own its parent.
 */
function PhaseStrip({ phases, moviesById, isWatched, doomsday }) {
  const scope = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(`${MOTION_OK} and (min-width: 901px)`, () => {
        const section = scope.current.querySelector(".dashboard-strip");
        const track = scope.current.querySelector(".dashboard-strip__track");
        const viewport = scope.current.querySelector(".dashboard-strip__viewport");
        const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

        section.classList.add("dashboard-strip--pinned");

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top+=68",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        // Emblems inside each panel drift against the slide for depth.
        gsap.utils.toArray(".dashboard-strip__emblems", track).forEach((cluster) => {
          gsap.fromTo(
            cluster,
            { x: 60 },
            {
              x: -60,
              ease: "none",
              scrollTrigger: {
                trigger: cluster,
                containerAnimation: slide,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });

        return () => {
          section.classList.remove("dashboard-strip--pinned");
        };
      });

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <div ref={scope}>
      <section className="dashboard-strip">
        <div className="dashboard-strip__head">
          <span className="app-eyebrow">The road so far</span>
          <h2 className="app-section-title">Seven chapters to Doomsday</h2>
        </div>

        <div className="dashboard-strip__viewport">
          <ol className="dashboard-strip__track">
            {phases.map((phase, index) => {
              const ids = phase.movieIds;
              const done = ids.filter((id) => isWatched(id)).length;
              const percent = Math.round((done / ids.length) * 100);

              return (
                <li
                  key={phase.id}
                  className="dashboard-strip__panel"
                >
                  <div
                    className="dashboard-strip__cover"
                    aria-hidden="true"
                  >
                    <Poster
                      item={moviesById[phase.cover]}
                      size="wide"
                    />
                  </div>
                  <span className="dashboard-strip__index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="dashboard-strip__saga">{phase.sagaTitle}</span>
                  <h3 className="dashboard-strip__title">{phase.title}</h3>
                  <span className="dashboard-strip__subtitle">
                    {phase.subtitle} · {phase.years}
                  </span>
                  <p className="dashboard-strip__tagline">{phase.tagline}</p>

                  <div className="dashboard-strip__emblems">
                    {ids.slice(0, 5).map((id) => (
                      <span
                        key={id}
                        className="dashboard-strip__emblem"
                        title={moviesById[id]?.title}
                      >
                        <Poster
                          item={moviesById[id]}
                          size="card"
                        />
                      </span>
                    ))}
                  </div>

                  <div className="dashboard-strip__progress">
                    <span className="app-label">
                      {done}/{ids.length} watched
                    </span>
                    <div className="app-progress">
                      <span
                        className="app-progress__fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}

            <li className="dashboard-strip__panel dashboard-strip__panel--finale">
              <span className="dashboard-strip__index">★</span>
              <span className="dashboard-strip__saga">Phase Six</span>
              <h3 className="dashboard-strip__title">{doomsday.title}</h3>
              <p className="dashboard-strip__tagline">
                Everything above converges here. Finish your essentials before the lights
                go down.
              </p>
              <div className="dashboard-strip__finale-mark">
                <Poster
                  item={doomsday}
                  size="card"
                />
              </div>
              <Link
                to="/syllabus?view=flow"
                className="app-btn app-btn--primary"
              >
                Follow the flow
                <ArrowRight size={18} />
              </Link>
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}

export default PhaseStrip;
