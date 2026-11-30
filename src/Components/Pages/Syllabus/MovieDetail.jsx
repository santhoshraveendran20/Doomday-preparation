import { useRef } from "react";
import { Link } from "react-router-dom";
import { Offcanvas } from "reactstrap";
import { X, ArrowLeft, ArrowRight, Check, Eye, Clapperboard, CalendarDays, Clock, Layers } from "lucide-react";
import { gsap, useGSAP, MOTION_OK } from "../../Animations/gsapSetup";
import { useWatchProgress } from "../../common/WatchProgress";
import PriorityChip, { TypeChip } from "../../common/PriorityChip";
import Poster from "../../common/Poster";
import ActorAvatar from "../../common/ActorAvatar";
import { formatDate, formatRuntime } from "../../common/format";
import "./detail.css";

/*
 * The drawer body is its own component so it mounts together with the
 * offcanvas portal — that way its entrance animation runs on every open,
 * and again (via `key`) when you step to the previous/next title.
 */
function DetailBody({ movie, phase, featuredHeroes, previous, next, onNavigate, onClose }) {
  const scope = useRef(null);
  const { isWatched, toggleWatched } = useWatchProgress();
  const watched = isWatched(movie.id);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".syllabus-detail__section", {
          y: 28,
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: "power3.out",
          delay: 0.15,
          clearProps: "transform",
        });
        gsap.from(".syllabus-detail__cast-card", {
          scale: 0.85,
          autoAlpha: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: "back.out(2)",
          delay: 0.45,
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
      className="syllabus-detail__inner"
    >
      <div className="syllabus-detail__banner">
        <Poster
          item={movie}
          size="banner"
        />
        <button
          type="button"
          className="syllabus-detail__close"
          onClick={onClose}
          aria-label="Close details"
        >
          <X size={20} />
        </button>
        <div className="syllabus-detail__heading">
          <div className="syllabus-detail__poster">
            <Poster
              item={movie}
              size="card"
            />
          </div>
          <div className="syllabus-detail__heading-text">
            <span className="syllabus-detail__order">
              Watch #{movie.order} · {movie.year}
            </span>
            <h2 className="syllabus-detail__title">{movie.title}</h2>
          </div>
        </div>
      </div>

      <div className="syllabus-detail__content">
        <section className="syllabus-detail__section syllabus-detail__actions">
          <div className="syllabus-detail__chips">
            <PriorityChip priority={movie.priority} />
            <TypeChip
              type={movie.type}
              episodes={movie.episodes}
            />
          </div>
          <button
            type="button"
            className={`app-btn app-btn--small ${watched ? "app-btn--ghost" : "app-btn--primary"}`}
            onClick={() => toggleWatched(movie.id)}
            aria-pressed={watched}
          >
            {watched ? <Check size={16} /> : <Eye size={16} />}
            {watched ? "Watched" : "Mark as watched"}
          </button>
        </section>

        <section className="syllabus-detail__section">
          <dl className="syllabus-detail__facts">
            <div>
              <dt>
                <CalendarDays size={14} /> Released
              </dt>
              <dd>{formatDate(movie.released)}</dd>
            </div>
            <div>
              <dt>
                <Clock size={14} /> Runtime
              </dt>
              <dd>{formatRuntime(movie.runtime, movie.type)}</dd>
            </div>
            <div>
              <dt>
                <Clapperboard size={14} /> Directed by
              </dt>
              <dd>{movie.director}</dd>
            </div>
            <div>
              <dt>
                <Layers size={14} /> Phase
              </dt>
              <dd>{phase?.title || "—"}</dd>
            </div>
          </dl>
        </section>

        <section className="syllabus-detail__section">
          <h3 className="syllabus-detail__label">Storyline</h3>
          <p className="syllabus-detail__text">{movie.synopsis}</p>
        </section>

        <section className="syllabus-detail__section syllabus-detail__why">
          <h3 className="syllabus-detail__label">Why it matters for Doomsday</h3>
          <p className="syllabus-detail__text">{movie.whyWatch}</p>
        </section>

        {featuredHeroes.length > 0 && (
          <section className="syllabus-detail__section">
            <h3 className="syllabus-detail__label">Doomsday characters you'll meet</h3>
            <div className="syllabus-detail__heroes">
              {featuredHeroes.map((hero) => (
                <Link
                  key={hero.id}
                  to={`/heroes?hero=${hero.id}`}
                  className="syllabus-detail__hero"
                >
                  <ActorAvatar
                    name={hero.actor}
                    size="small"
                  />
                  {hero.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="syllabus-detail__section">
          <h3 className="syllabus-detail__label">Cast</h3>
          <ul className="syllabus-detail__cast">
            {movie.cast?.map((member) => (
              <li
                key={`${member.actor}-${member.character}`}
                className="syllabus-detail__cast-card"
              >
                <ActorAvatar name={member.actor} />
                <span className="syllabus-detail__cast-text">
                  <span className="syllabus-detail__actor">{member.actor}</span>
                  <span className="syllabus-detail__character">{member.character}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <nav
          className="syllabus-detail__section syllabus-detail__pager"
          aria-label="Watch order"
        >
          <button
            type="button"
            className="syllabus-detail__page"
            onClick={() => onNavigate(previous.id)}
            disabled={!previous}
          >
            <ArrowLeft size={16} />
            <span>
              <small>Previous</small>
              {previous ? previous.title : "Start of the list"}
            </span>
          </button>
          <button
            type="button"
            className="syllabus-detail__page syllabus-detail__page--next"
            onClick={() => onNavigate(next.id)}
            disabled={!next}
          >
            <span>
              <small>Up next</small>
              {next ? next.title : "Avengers: Doomsday"}
            </span>
            <ArrowRight size={16} />
          </button>
        </nav>
      </div>
    </div>
  );
}

function MovieDetail({ movie, orderedMovies, phasesById, heroes, onClose, onNavigate }) {
  // Keep showing the last movie while the drawer slides closed.
  const lastMovie = useRef(null);
  if (movie) {
    lastMovie.current = movie;
  }
  const shown = movie || lastMovie.current;

  let body = null;
  if (shown) {
    const index = orderedMovies.findIndex((item) => item.id === shown.id);
    const previous = index > 0 ? orderedMovies[index - 1] : null;
    const next = index >= 0 && index < orderedMovies.length - 1 ? orderedMovies[index + 1] : null;
    const featuredHeroes = heroes.filter((hero) => hero.watchList.includes(shown.id));

    body = (
      <DetailBody
        key={shown.id}
        movie={shown}
        phase={phasesById[shown.phase]}
        featuredHeroes={featuredHeroes}
        previous={previous}
        next={next}
        onNavigate={onNavigate}
        onClose={onClose}
      />
    );
  }

  return (
    <Offcanvas
      isOpen={Boolean(movie)}
      toggle={onClose}
      direction="end"
      className="syllabus-detail"
      aria-label={shown ? `${shown.title} details` : "Movie details"}
    >
      {body}
    </Offcanvas>
  );
}

export default MovieDetail;
