import { useSearchParams } from "react-router-dom";
import Layouts from "../Layouts/Layouts";
import State from "../../common/State";
import CardData from "../../Skeleton-loading/CardData";
import Poster from "../../common/Poster";
import TextReveal from "../../Animations/TextReveal";
import ScrollReveal from "../../Animations/ScrollReveal";
import TiltCard from "../../Animations/TiltCard";
import { useWatchProgress } from "../../common/WatchProgress";
import { percentOf } from "../../common/format";
import HeroDetail from "./HeroDetail";
import { useHeroes } from "./actions";
import "./heroes.css";

function HeroCard({ hero, done, total, onOpen }) {
  return (
    <TiltCard
      as="button"
      type="button"
      className="heroes-card"
      onClick={onOpen}
      aria-label={`${hero.name}, played by ${hero.actor}. ${done} of ${total} catch-up titles watched.`}
    >
      <Poster
        item={hero}
        size="portrait"
      />
      <span className="heroes-card__body">
        <span className="heroes-card__name">{hero.name}</span>
        <span className="heroes-card__actor">{hero.actor}</span>
        <span className="heroes-card__progress">
          <span className="heroes-card__count">
            {done}/{total}
          </span>
          <span className="heroes-card__bar">
            <span
              className="heroes-card__fill"
              style={{ width: `${percentOf(done, total)}%` }}
            />
          </span>
        </span>
      </span>
    </TiltCard>
  );
}

function Heroes() {
  // Team filter and the open hero live in the URL (shareable, survive reload).
  const [params, setParams] = useSearchParams();
  const team = params.get("team") || "";
  const openHeroId = params.get("hero") || "";

  const { data, isLoading, error, refetch } = useHeroes();
  const { isWatched } = useWatchProgress();

  const set = (changes) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const [key, value] of Object.entries(changes)) {
        if (value) {
          next.set(key, value);
        } else {
          next.delete(key);
        }
      }
      return next;
    });
  };

  const heroes = data?.heroes || [];
  const teams = data?.teams || [];
  const openHero = heroes.find((hero) => hero.id === openHeroId) || null;

  let visibleTeams = teams;
  if (team) {
    visibleTeams = teams.filter((name) => name === team);
  }

  let content;
  if (isLoading) {
    content = <CardData count={10} />;
  } else if (error) {
    content = (
      <State
        error
        size="page"
        title="The roster could not be loaded"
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
        Something went wrong while loading the heroes.
      </State>
    );
  } else if (!heroes.length) {
    content = (
      <State
        size="page"
        title="No heroes yet"
      >
        Add heroes to mockdata.js to fill the roster.
      </State>
    );
  } else {
    content = visibleTeams.map((teamName) => {
      const members = heroes.filter((hero) => hero.team === teamName);
      if (!members.length) {
        return null;
      }

      return (
        <section
          key={teamName}
          className="heroes-team"
        >
          <div className="heroes-team__head">
            <h2 className="heroes-team__title">{teamName}</h2>
            <span className="heroes-team__count">{members.length}</span>
          </div>
          <ScrollReveal
            className="heroes-grid"
            effect="scale"
            stagger={0.06}
            deps={[team]}
          >
            {members.map((hero) => {
              const done = hero.watchList.filter((id) => isWatched(id)).length;
              return (
                <HeroCard
                  key={hero.id}
                  hero={hero}
                  done={done}
                  total={hero.watchList.length}
                  onOpen={() => set({ hero: hero.id })}
                />
              );
            })}
          </ScrollReveal>
        </section>
      );
    });
  }

  return (
    <Layouts>
      <div className="heroes-container">
        <header className="heroes-header">
          <span className="app-eyebrow">Confirmed for Doomsday</span>
          <TextReveal
            text="Know Your Roster"
            className="heroes-header__title app-display"
          />
          <p className="app-section-lead">
            Everyone Marvel has announced so far, grouped by team. Open a character to see
            exactly which titles catch you up on them — and tick them off right there.
          </p>
        </header>

        <div
          className="heroes-filters"
          role="radiogroup"
          aria-label="Filter by team"
        >
          <button
            type="button"
            role="radio"
            aria-checked={!team}
            className={`heroes-filters__chip ${!team ? "heroes-filters__chip--active" : ""}`}
            onClick={() => set({ team: "" })}
          >
            All teams
          </button>
          {teams.map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={team === name}
              className={`heroes-filters__chip ${team === name ? "heroes-filters__chip--active" : ""}`}
              onClick={() => set({ team: name })}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="heroes-content">{content}</div>
      </div>

      <HeroDetail
        hero={openHero}
        moviesById={data?.moviesById || {}}
        onClose={() => set({ hero: "" })}
      />
    </Layouts>
  );
}

export default Heroes;
