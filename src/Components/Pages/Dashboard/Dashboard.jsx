import { Link } from "react-router-dom";
import { ArrowRight, Users, Check, Eye, Zap, BookOpen, Trophy } from "lucide-react";
import Layouts from "../Layouts/Layouts";
import State from "../../common/State";
import CardData from "../../Skeleton-loading/CardData";
import Countdown from "../../common/Countdown";
import ProgressRing from "../../common/ProgressRing";
import Poster from "../../common/Poster";
import PriorityChip from "../../common/PriorityChip";
import TextReveal from "../../Animations/TextReveal";
import ScrollReveal from "../../Animations/ScrollReveal";
import TiltCard from "../../Animations/TiltCard";
import Parallax from "../../Animations/Parallax";
import { useWatchProgress } from "../../common/WatchProgress";
import { formatHours, formatDate, priorityAllows, percentOf } from "../../common/format";
import GalleryGrid from "./GalleryGrid";
import PhaseStrip from "./PhaseStrip";
import { useDashboard } from "./actions";
import "./dashboard.css";

const WATCH_PLANS = [
  {
    id: "essential",
    title: "Speed run",
    blurb: "Only the titles that set up Doomsday directly.",
    icon: Zap,
  },
  {
    id: "recommended",
    title: "Full briefing",
    blurb: "Essentials plus the context that makes the reunion land.",
    icon: BookOpen,
  },
  {
    id: "",
    title: "Completionist",
    blurb: "Every film and series in the syllabus, start to finish.",
    icon: Trophy,
  },
];

const PRIORITY_ORDER = ["essential", "recommended", "optional"];

function Dashboard() {
  const { data, isLoading, error, refetch } = useDashboard();
  const { isWatched, toggleWatched } = useWatchProgress();

  if (isLoading) {
    return (
      <Layouts>
        <div className="dashboard-container">
          <CardData count={8} />
        </div>
      </Layouts>
    );
  }

  if (error) {
    return (
      <Layouts>
        <div className="dashboard-container">
          <State
            error
            size="page"
            title="The mission briefing could not be loaded"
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
            Something went wrong while loading the dashboard.
          </State>
        </div>
      </Layouts>
    );
  }

  const movies = data?.movies || [];
  const essentials = movies.filter((movie) => movie.priority === "essential");
  const essentialsDone = essentials.filter((movie) => isWatched(movie.id)).length;
  const totalDone = movies.filter((movie) => isWatched(movie.id)).length;
  const essentialMinutes = essentials.reduce((total, movie) => total + (movie.runtime || 0), 0);

  // Next essential you haven't seen; if they're all done, the next of anything.
  let upNext = essentials.find((movie) => !isWatched(movie.id));
  if (!upNext) {
    upNext = movies.find((movie) => !isWatched(movie.id));
  }

  const stats = [
    { label: "Titles in the syllabus", value: movies.length },
    { label: "Essential watches", value: essentials.length },
    { label: "Hours for essentials", value: formatHours(essentialMinutes) },
    { label: "Doomsday characters", value: data?.heroes?.length || 0 },
  ];

  return (
    <Layouts>
      <div className="dashboard-container">
        {/* ---------------- hero ---------------- */}
        <section className="dashboard-hero">
          <div
            className="dashboard-hero__backdrop"
            aria-hidden="true"
          >
            <Poster
              item={data.doomsday}
              size="banner"
            />
          </div>

          <div className="dashboard-hero__text">
            <span className="app-eyebrow">Mission file · {data.doomsday.phase}</span>
            <TextReveal
              text="Avengers: Doomsday"
              className="dashboard-hero__title app-display"
            />
            <p className="dashboard-hero__lead">
              {movies.length} films and series, one villain in an iron mask. Here's everything
              to watch before <strong>{formatDate(data.doomsday.released)}</strong> — in order,
              with the cast and storyline for every title.
            </p>

            <Countdown
              target={data.doomsday.released}
              size="large"
            />

            <div className="dashboard-hero__actions">
              <Link
                to="/syllabus"
                className="app-btn app-btn--primary"
              >
                Start the syllabus
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/heroes"
                className="app-btn app-btn--ghost"
              >
                <Users size={18} />
                Meet the roster
              </Link>
            </div>
          </div>

          <GalleryGrid
            heroes={data.heroes}
            doomsday={data.doomsday}
          />
        </section>

        {/* ---------------- stats ---------------- */}
        <ScrollReveal
          className="dashboard-stats"
          effect="flip"
          stagger={0.1}
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="dashboard-stats__item"
            >
              <span className="dashboard-stats__value">{stat.value}</span>
              <span className="app-label">{stat.label}</span>
            </div>
          ))}
        </ScrollReveal>

        {/* ---------------- progress + up next ---------------- */}
        <section className="dashboard-progress">
          <ScrollReveal
            className="dashboard-progress__panel"
            effect="left"
          >
            <span className="app-eyebrow">Readiness</span>
            <div className="dashboard-progress__ring-row">
              <ProgressRing
                percent={percentOf(essentialsDone, essentials.length)}
                size={168}
                stroke={14}
                label="essentials"
              />
              <ul className="dashboard-progress__bars">
                {PRIORITY_ORDER.map((priority) => {
                  const group = movies.filter((movie) => movie.priority === priority);
                  const done = group.filter((movie) => isWatched(movie.id)).length;
                  return (
                    <li key={priority}>
                      <div className="dashboard-progress__bar-head">
                        <PriorityChip priority={priority} />
                        <span>
                          {done}/{group.length}
                        </span>
                      </div>
                      <div className="app-progress">
                        <span
                          className="app-progress__fill"
                          style={{ width: `${percentOf(done, group.length)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="dashboard-progress__total">
              {totalDone} of {movies.length} titles watched overall.
            </p>
          </ScrollReveal>

          <ScrollReveal
            className="dashboard-next"
            effect="right"
          >
            {upNext ? (
              <div className="dashboard-next__card">
                <div className="dashboard-next__poster">
                  <Poster
                    item={upNext}
                    size="card"
                  />
                </div>
                <div className="dashboard-next__body">
                  <span className="app-eyebrow">Up next · #{upNext.order}</span>
                  <h2 className="dashboard-next__title">{upNext.title}</h2>
                  <div className="dashboard-next__meta">
                    <PriorityChip priority={upNext.priority} />
                    <span>
                      {upNext.year} · {upNext.director}
                    </span>
                  </div>
                  <p className="dashboard-next__why">{upNext.whyWatch}</p>
                  <div className="dashboard-next__actions">
                    <Link
                      to={`/syllabus?movie=${upNext.id}`}
                      className="app-btn app-btn--ghost app-btn--small"
                    >
                      <Eye size={16} />
                      Cast & story
                    </Link>
                    <button
                      type="button"
                      className="app-btn app-btn--primary app-btn--small"
                      onClick={() => toggleWatched(upNext.id)}
                    >
                      <Check size={16} />
                      Mark watched
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <State
                title="Mission ready"
                icon={<Check size={24} />}
                actions={
                  <Link
                    to="/doomsday"
                    className="app-btn app-btn--primary app-btn--small"
                  >
                    Open the mission file
                  </Link>
                }
              >
                You've watched the entire syllabus. Grab your tickets.
              </State>
            )}
          </ScrollReveal>
        </section>
      </div>

      {/* ---------------- pinned horizontal phases ---------------- */}
      <PhaseStrip
        phases={data.phases}
        moviesById={data.moviesById}
        isWatched={isWatched}
        doomsday={data.doomsday}
      />

      <div className="dashboard-container">
        {/* ---------------- watch plans ---------------- */}
        <section className="dashboard-plans">
          <div className="dashboard-plans__head">
            <span className="app-eyebrow">Pick your plan</span>
            <h2 className="app-section-title">How much time do you have?</h2>
          </div>

          <ScrollReveal
            className="dashboard-plans__grid"
            effect="rise"
            stagger={0.12}
          >
            {WATCH_PLANS.map((plan) => {
              const Icon = plan.icon;
              const included = movies.filter((movie) => priorityAllows(plan.id, movie.priority));
              const minutes = included.reduce((total, movie) => total + (movie.runtime || 0), 0);
              const done = included.filter((movie) => isWatched(movie.id)).length;
              let link = "/syllabus?view=flow";
              if (plan.id) {
                link = `/syllabus?view=flow&priority=${plan.id}`;
              }

              return (
                <TiltCard
                  key={plan.title}
                  className="dashboard-plan"
                >
                  <span className="dashboard-plan__icon">
                    <Icon size={22} />
                  </span>
                  <h3 className="dashboard-plan__title">{plan.title}</h3>
                  <p className="dashboard-plan__blurb">{plan.blurb}</p>
                  <div className="dashboard-plan__numbers">
                    <div>
                      <strong>{included.length}</strong>
                      <span>titles</span>
                    </div>
                    <div>
                      <strong>{formatHours(minutes)}</strong>
                      <span>watch time</span>
                    </div>
                    <div>
                      <strong>{done}</strong>
                      <span>done</span>
                    </div>
                  </div>
                  <Link
                    to={link}
                    className="app-btn app-btn--ghost app-btn--small dashboard-plan__link"
                  >
                    Use this plan
                    <ArrowRight size={16} />
                  </Link>
                </TiltCard>
              );
            })}
          </ScrollReveal>
        </section>

        {/* ---------------- closing band ---------------- */}
        <section className="dashboard-band">
          <div
            className="dashboard-band__backdrop"
            aria-hidden="true"
          >
            <Poster
              item={data.doomsday}
              size="banner"
            />
          </div>
          <Parallax
            className="dashboard-band__mark"
            speed={-140}
          >
            <Poster
              item={data.doomsday}
              size="large"
            />
          </Parallax>
          <div className="dashboard-band__text">
            <TextReveal
              as="h2"
              text="Doom is coming."
              trigger="scroll"
              className="dashboard-band__title app-display"
            />
            <p>
              Robert Downey Jr. returns to the MCU as Victor von Doom. Learn who's standing
              against him.
            </p>
            <Link
              to="/doomsday"
              className="app-btn app-btn--primary"
            >
              Open the mission file
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </div>
    </Layouts>
  );
}

export default Dashboard;
