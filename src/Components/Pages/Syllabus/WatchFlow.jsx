import { useRef } from "react";
import { Link } from "react-router-dom";
import { GitBranch, CornerDownLeft, ArrowRight } from "lucide-react";
import { gsap, useGSAP, MOTION_OK } from "../../Animations/gsapSetup";
import TriCheckbox from "../../common/TriCheckbox";
import PriorityChip, { TypeChip } from "../../common/PriorityChip";
import Poster from "../../common/Poster";
import Countdown from "../../common/Countdown";
import { formatRuntime } from "../../common/format";

/*
 * Turns the ordered list into segments: a phase marker whenever the phase
 * changes, single nodes on the main line, and one grouped "branch" for the
 * consecutive Fox X-Men titles that sit off the main line.
 */
function buildSegments(movies) {
  const segments = [];
  let lastPhase = "";

  movies.forEach((movie) => {
    if (movie.track === "branch") {
      const previous = segments[segments.length - 1];
      if (previous && previous.kind === "branch") {
        previous.movies.push(movie);
      } else {
        segments.push({ kind: "branch", key: `branch-${movie.id}`, movies: [movie] });
      }
      return;
    }

    if (movie.phase !== lastPhase) {
      segments.push({ kind: "phase", key: `phase-${movie.phase}-${movie.id}`, phaseId: movie.phase });
      lastPhase = movie.phase;
    }

    segments.push({ kind: "node", key: movie.id, movie });
  });

  return segments;
}

function FlowNode({ movie, watched, onToggleMovie, onOpenMovie }) {
  return (
    <li className={`syllabus-flow__node ${watched ? "syllabus-flow__node--watched" : ""}`}>
      <span
        className="syllabus-flow__dot"
        aria-hidden="true"
      >
        {movie.order}
      </span>

      <article className="syllabus-flow__card">
        <button
          type="button"
          className="syllabus-flow__poster"
          onClick={() => onOpenMovie(movie.id)}
          aria-label={`Open details for ${movie.title}`}
        >
          <Poster
            item={movie}
            size="card"
          />
        </button>

        <div className="syllabus-flow__body">
          <div className="syllabus-flow__chips">
            <PriorityChip priority={movie.priority} />
            <TypeChip
              type={movie.type}
              episodes={movie.episodes}
            />
            <span className="syllabus-flow__year">
              {movie.year} · {formatRuntime(movie.runtime, movie.type)}
            </span>
          </div>

          <button
            type="button"
            className="syllabus-flow__title"
            onClick={() => onOpenMovie(movie.id)}
          >
            {movie.title}
          </button>

          <p className="syllabus-flow__why">{movie.whyWatch}</p>
        </div>

        <div className="syllabus-flow__check">
          <TriCheckbox
            checked={watched}
            onChange={() => onToggleMovie(movie.id)}
            label={`Mark ${movie.title} as watched`}
            size="large"
          />
          <span className="syllabus-flow__check-label">{watched ? "Done" : "Watch"}</span>
        </div>
      </article>
    </li>
  );
}

function WatchFlow({ movies, phasesById, doomsday, isWatched, onToggleMovie, onOpenMovie, revealKey }) {
  const scope = useRef(null);
  const segments = buildSegments(movies);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        // The spine fills in as you scroll down the flow.
        gsap.fromTo(
          ".syllabus-flow__line-fill",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: scope.current,
              start: "top 65%",
              end: "bottom 65%",
              scrub: 0.4,
            },
          },
        );

        // Each stop slides in, and its numbered dot pops, as it reaches view.
        const stops = gsap.utils.toArray(
          ".syllabus-flow__node, .syllabus-flow__marker, .syllabus-flow__branch-head, .syllabus-flow__branch-foot, .syllabus-flow__finale",
          scope.current,
        );

        stops.forEach((stop) => {
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: stop,
              start: "top 90%",
              once: true,
            },
          });

          timeline.from(stop, {
            x: 60,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform",
          });

          const dot = stop.querySelector(".syllabus-flow__dot, .syllabus-flow__marker-diamond");
          if (dot) {
            timeline.from(
              dot,
              { scale: 0, duration: 0.5, ease: "back.out(3)", clearProps: "transform" },
              "-=0.45",
            );
          }
        });
      });

      return () => mm.revert();
    },
    { scope, dependencies: [revealKey], revertOnUpdate: true },
  );

  return (
    <div
      ref={scope}
      className="syllabus-flow"
    >
      <div
        className="syllabus-flow__line"
        aria-hidden="true"
      >
        <span className="syllabus-flow__line-fill" />
      </div>

      <ol className="syllabus-flow__list">
        {segments.map((segment) => {
          if (segment.kind === "phase") {
            const phase = phasesById[segment.phaseId];
            return (
              <li
                key={segment.key}
                className="syllabus-flow__marker"
              >
                <span
                  className="syllabus-flow__marker-diamond"
                  aria-hidden="true"
                />
                <span className="syllabus-flow__marker-saga">{phase?.sagaTitle}</span>
                <span className="syllabus-flow__marker-title">
                  {phase?.title} <em>{phase?.subtitle}</em>
                </span>
              </li>
            );
          }

          if (segment.kind === "branch") {
            const branchPhase = phasesById[segment.movies[0].phase];
            return (
              <li
                key={segment.key}
                className="syllabus-flow__branch"
              >
                <div className="syllabus-flow__branch-head">
                  <GitBranch size={18} />
                  <span>
                    <strong>Detour · {branchPhase?.title}</strong>
                    {branchPhase?.tagline}
                  </span>
                </div>

                <ol className="syllabus-flow__branch-list">
                  {segment.movies.map((movie) => (
                    <FlowNode
                      key={movie.id}
                      movie={movie}
                      watched={isWatched(movie.id)}
                      onToggleMovie={onToggleMovie}
                      onOpenMovie={onOpenMovie}
                    />
                  ))}
                </ol>

                <div className="syllabus-flow__branch-foot">
                  <CornerDownLeft size={16} />
                  Rejoin the main line
                </div>
              </li>
            );
          }

          return (
            <FlowNode
              key={segment.key}
              movie={segment.movie}
              watched={isWatched(segment.movie.id)}
              onToggleMovie={onToggleMovie}
              onOpenMovie={onOpenMovie}
            />
          );
        })}

        <li className="syllabus-flow__finale">
          <span
            className="syllabus-flow__dot syllabus-flow__dot--finale"
            aria-hidden="true"
          >
            ★
          </span>
          <div className="syllabus-flow__finale-card">
            <div className="syllabus-flow__finale-art">
              <Poster
                item={doomsday}
                size="card"
              />
            </div>
            <div className="syllabus-flow__finale-body">
              <span className="app-eyebrow">Final exam</span>
              <h3 className="syllabus-flow__finale-title">{doomsday.title}</h3>
              <Countdown
                target={doomsday.released}
                size="compact"
              />
              <Link
                to="/doomsday"
                className="app-btn app-btn--primary app-btn--small"
              >
                Mission file
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </li>
      </ol>
    </div>
  );
}

export default WatchFlow;
