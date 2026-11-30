import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, Clapperboard, PenLine, Info, PartyPopper } from "lucide-react";
import Layouts from "../Layouts/Layouts";
import State from "../../common/State";
import ListData from "../../Skeleton-loading/ListData";
import Countdown from "../../common/Countdown";
import ProgressRing from "../../common/ProgressRing";
import TriCheckbox from "../../common/TriCheckbox";
import Poster from "../../common/Poster";
import ActorAvatar from "../../common/ActorAvatar";
import TextReveal from "../../Animations/TextReveal";
import ScrollReveal from "../../Animations/ScrollReveal";
import Parallax from "../../Animations/Parallax";
import { useWatchProgress } from "../../common/WatchProgress";
import { formatDate, percentOf } from "../../common/format";
import { useDoomsday } from "./actions";
import "./doomsday.css";

function Doomsday() {
  const { data, isLoading, error, refetch } = useDoomsday();
  const { isWatched, toggleWatched } = useWatchProgress();

  let body;

  if (isLoading) {
    body = <ListData rows={8} />;
  } else if (error) {
    body = (
      <State
        error
        size="page"
        title="The mission file could not be loaded"
        actions={
          <button
            type="button"
            className="app-btn app-btn--primary app-btn--small"
            onClick={() => refetch()}
          >
            Try again
          </button>
        }
      >
        Something went wrong while loading the Doomsday details.
      </State>
    );
  } else {
    const film = data.film;
    const essentials = data.essentials;
    const done = essentials.filter((movie) => isWatched(movie.id)).length;
    const remaining = essentials.filter((movie) => !isWatched(movie.id));

    body = (
      <>
        {/* ---------------- hero ---------------- */}
        <section className="doomsday-hero">
          <div
            className="doomsday-hero__backdrop"
            aria-hidden="true"
          >
            <Poster
              item={film}
              size="banner"
            />
          </div>

          <Parallax
            className="doomsday-hero__mark"
            speed={-120}
          >
            <Poster
              item={film}
              size="large"
            />
          </Parallax>

          <div className="doomsday-hero__text">
            <span className="app-eyebrow">The final exam · {film.phase}</span>
            <TextReveal
              text="Avengers:"
              className="doomsday-hero__kicker app-display"
            />
            <TextReveal
              text="Doomsday"
              as="span"
              delay={0.3}
              className="doomsday-hero__title app-display"
            />

            <ul className="doomsday-hero__facts">
              <li>
                <CalendarDays size={18} />
                <span>
                  <small>In theaters</small>
                  {formatDate(film.released)}
                </span>
              </li>
              <li>
                <Clapperboard size={18} />
                <span>
                  <small>Directed by</small>
                  {film.directors}
                </span>
              </li>
              <li>
                <PenLine size={18} />
                <span>
                  <small>Written by</small>
                  {film.writers}
                </span>
              </li>
            </ul>

            <Countdown
              target={film.released}
              size="large"
            />
          </div>
        </section>

        {/* ---------------- story so far ---------------- */}
        <ScrollReveal
          className="doomsday-story"
          effect="blur"
        >
          <span className="app-eyebrow">The story so far</span>
          <p className="doomsday-story__text">{film.synopsis}</p>
        </ScrollReveal>

        {/* ---------------- readiness + facts ---------------- */}
        <section className="doomsday-grid">
          <ScrollReveal
            className="doomsday-ready"
            effect="left"
          >
            <div className="doomsday-ready__head">
              <ProgressRing
                percent={percentOf(done, essentials.length)}
                size={132}
                stroke={12}
                label="ready"
              />
              <div>
                <h2 className="doomsday-ready__title">Readiness check</h2>
                <p className="doomsday-ready__sub">
                  {done} of {essentials.length} essential titles watched.
                </p>
              </div>
            </div>

            {remaining.length ? (
              <ul className="doomsday-ready__list">
                {remaining.map((movie) => (
                  <li
                    key={movie.id}
                    className="doomsday-ready__item"
                  >
                    <TriCheckbox
                      checked={false}
                      onChange={() => toggleWatched(movie.id)}
                      label={`Mark ${movie.title} as watched`}
                    />
                    <span className="doomsday-ready__order">#{movie.order}</span>
                    <span className="doomsday-ready__name">{movie.title}</span>
                    <Link
                      to={`/syllabus?movie=${movie.id}`}
                      className="doomsday-ready__link"
                      aria-label={`Open ${movie.title} in the syllabus`}
                    >
                      <ArrowUpRight size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <State
                size="compact"
                title="You're ready"
                icon={<PartyPopper size={24} />}
              >
                Every essential is done. See you opening night.
              </State>
            )}
          </ScrollReveal>

          <div className="doomsday-facts">
            <h2 className="app-section-title">What we know</h2>
            <ScrollReveal
              as="ol"
              className="doomsday-facts__list"
              effect="right"
              stagger={0.1}
            >
              {film.knownFacts.map((fact, index) => (
                <li
                  key={fact}
                  className="doomsday-facts__item"
                >
                  <span className="doomsday-facts__num">{String(index + 1).padStart(2, "0")}</span>
                  <p>{fact}</p>
                </li>
              ))}
            </ScrollReveal>
          </div>
        </section>

        {/* ---------------- cast ---------------- */}
        <section className="doomsday-cast">
          <div className="doomsday-cast__head">
            <span className="app-eyebrow">Announced cast</span>
            <h2 className="app-section-title">Who's assembling</h2>
          </div>

          {data.teams.map((team) => {
            const members = data.heroes.filter((hero) => hero.team === team);
            if (!members.length) {
              return null;
            }
            return (
              <div
                key={team}
                className="doomsday-cast__team"
              >
                <h3 className="doomsday-cast__team-name">{team}</h3>
                <ScrollReveal
                  as="ul"
                  className="doomsday-cast__list"
                  effect="rise"
                  stagger={0.05}
                >
                  {members.map((hero) => (
                    <li key={hero.id}>
                      <Link
                        to={`/heroes?hero=${hero.id}`}
                        className="doomsday-cast__member"
                      >
                        <ActorAvatar
                          name={hero.actor}
                          size="large"
                        />
                        <span className="doomsday-cast__text">
                          <span className="doomsday-cast__actor">{hero.actor}</span>
                          <span className="doomsday-cast__role">{hero.name}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ScrollReveal>
              </div>
            );
          })}

          <p className="doomsday-cast__note">
            <Info size={16} />
            {film.note}
          </p>
        </section>
      </>
    );
  }

  return (
    <Layouts>
      <div className="doomsday-container">{body}</div>
    </Layouts>
  );
}

export default Doomsday;
