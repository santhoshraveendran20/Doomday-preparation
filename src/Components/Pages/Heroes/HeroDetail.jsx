import { useRef } from "react";
import { Link } from "react-router-dom";
import { Modal } from "reactstrap";
import { X, ArrowUpRight } from "lucide-react";
import { gsap, useGSAP, MOTION_OK } from "../../Animations/gsapSetup";
import { useWatchProgress } from "../../common/WatchProgress";
import TriCheckbox from "../../common/TriCheckbox";
import PriorityChip from "../../common/PriorityChip";
import Poster from "../../common/Poster";

// Body mounts with the modal, so its entrance animation runs on every open.
function HeroBody({ hero, moviesById, onClose }) {
  const scope = useRef(null);
  const { isWatched, toggleWatched } = useWatchProgress();
  const watchList = hero.watchList.map((id) => moviesById[id]).filter(Boolean);
  const done = watchList.filter((movie) => isWatched(movie.id)).length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".heroes-detail__portrait", {
          x: -40,
          autoAlpha: 0,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform",
        });
        gsap.from(".heroes-detail__reveal", {
          y: 24,
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.06,
          ease: "power3.out",
          delay: 0.1,
          clearProps: "transform",
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      className="heroes-detail"
    >
      <button
        type="button"
        className="heroes-detail__close"
        onClick={onClose}
        aria-label="Close"
      >
        <X size={20} />
      </button>

      <div className="heroes-detail__portrait">
        <Poster
          item={hero}
          size="portrait"
        />
      </div>

      <div className="heroes-detail__body">
        <span className="heroes-detail__reveal heroes-detail__team">{hero.team}</span>
        <h2 className="heroes-detail__reveal heroes-detail__name">{hero.name}</h2>
        <p className="heroes-detail__reveal heroes-detail__real">
          {hero.realName} · played by <strong>{hero.actor}</strong>
        </p>
        <p className="heroes-detail__reveal heroes-detail__briefing">{hero.briefing}</p>

        <div className="heroes-detail__reveal heroes-detail__list-head">
          <span className="app-label">Watch to catch up</span>
          <span className="app-label">
            {done}/{watchList.length} done
          </span>
        </div>

        <ul className="heroes-detail__list">
          {watchList.map((movie) => (
            <li
              key={movie.id}
              className={`heroes-detail__reveal heroes-detail__item ${isWatched(movie.id) ? "heroes-detail__item--watched" : ""}`}
            >
              <TriCheckbox
                checked={isWatched(movie.id)}
                onChange={() => toggleWatched(movie.id)}
                label={`Mark ${movie.title} as watched`}
              />
              <Poster
                item={movie}
                size="thumb"
              />
              <span className="heroes-detail__item-text">
                <span className="heroes-detail__item-title">{movie.title}</span>
                <span className="heroes-detail__item-year">{movie.year}</span>
              </span>
              <PriorityChip priority={movie.priority} />
              <Link
                to={`/syllabus?movie=${movie.id}`}
                className="heroes-detail__item-link"
                aria-label={`Open ${movie.title} in the syllabus`}
              >
                <ArrowUpRight size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function HeroDetail({ hero, moviesById, onClose }) {
  // Keep the last hero on screen while the modal fades out.
  const lastHero = useRef(null);
  if (hero) {
    lastHero.current = hero;
  }
  const shown = hero || lastHero.current;

  return (
    <Modal
      isOpen={Boolean(hero)}
      toggle={onClose}
      centered
      size="lg"
      contentClassName="heroes-detail__content"
    >
      {shown && (
        <HeroBody
          key={shown.id}
          hero={shown}
          moviesById={moviesById}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

export default HeroDetail;
