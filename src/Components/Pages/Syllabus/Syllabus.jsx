import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Modal, ModalBody } from "reactstrap";
import toast from "react-hot-toast";
import { ListTree, GitBranch, ChevronsDownUp, ChevronsUpDown, RotateCcw, EyeOff } from "lucide-react";
import Layouts from "../Layouts/Layouts";
import State from "../../common/State";
import ListData from "../../Skeleton-loading/ListData";
import TriCheckbox from "../../common/TriCheckbox";
import TextReveal from "../../Animations/TextReveal";
import ScrollReveal from "../../Animations/ScrollReveal";
import { useWatchProgress } from "../../common/WatchProgress";
import { PRIORITY_INFO, syllabusTree } from "../../common/mockdata";
import { formatHours, priorityAllows } from "../../common/format";
import SyllabusTree from "./SyllabusTree";
import WatchFlow from "./WatchFlow";
import MovieDetail from "./MovieDetail";
import { useSyllabus } from "./actions";
import "./syllabus.css";
import "./flow.css";

const VIEW_TABS = [
  { id: "tree", label: "Tree checklist", icon: ListTree },
  { id: "flow", label: "Watch flow", icon: GitBranch },
];

const PRIORITY_FILTERS = [
  { value: "", label: "Everything" },
  { value: "recommended", label: "Essential + Recommended" },
  { value: "essential", label: "Essentials only" },
];

// Every saga and phase id, so the tree can start fully expanded.
const ALL_GROUP_IDS = syllabusTree.flatMap((saga) => [saga.id, ...saga.children.map((phase) => phase.id)]);

function Syllabus() {
  // View, filters and the open movie live in the URL so a reload or a
  // shared link lands on exactly the same screen.
  const [params, setParams] = useSearchParams();
  const view = params.get("view") === "flow" ? "flow" : "tree";
  const priority = params.get("priority") || "";
  const hideWatched = params.get("hide") === "1";
  const openMovieId = params.get("movie") || "";

  const [expanded, setExpanded] = useState(() => new Set(ALL_GROUP_IDS));
  const [isResetOpen, setIsResetOpen] = useState(false);

  const { data, isLoading, error, refetch } = useSyllabus();
  const { watched, isWatched, toggleWatched, setManyWatched, resetWatched } = useWatchProgress();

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

  // Titles inside the priority filter (before "hide watched" is applied).
  const scopedMovies = useMemo(() => {
    if (!data?.movies) {
      return [];
    }
    return data.movies.filter((movie) => priorityAllows(priority, movie.priority));
  }, [data, priority]);

  const visibleMovies = scopedMovies.filter((movie) => {
    if (hideWatched && watched[movie.id]) {
      return false;
    }
    return true;
  });
  const visibleIds = new Set(visibleMovies.map((movie) => movie.id));

  const watchedInScope = scopedMovies.filter((movie) => watched[movie.id]);
  const minutesLeft = scopedMovies
    .filter((movie) => !watched[movie.id])
    .reduce((total, movie) => total + (movie.runtime || 0), 0);
  let scopePercent = 0;
  if (scopedMovies.length) {
    scopePercent = Math.round((watchedInScope.length / scopedMovies.length) * 100);
  }

  // A key that changes when the visible list changes, so reveals replay.
  const revealKey = `${view}-${priority}-${hideWatched}-${hideWatched ? watchedInScope.length : ""}`;

  const openMovie = data?.moviesById?.[openMovieId] || null;

  // When the last title of a phase gets ticked, celebrate it.
  const celebratePhase = (movieId) => {
    const movie = data?.moviesById?.[movieId];
    const phase = data?.phasesById?.[movie?.phase];
    if (!phase) {
      return;
    }
    const others = phase.movieIds.filter((id) => id !== movieId);
    const phaseDone = others.every((id) => watched[id]);
    if (phaseDone) {
      toast.success(`${phase.title} complete — ${phase.subtitle}!`);
    }
  };

  const handleToggleMovie = (movieId) => {
    const willWatch = !watched[movieId];
    toggleWatched(movieId);
    if (willWatch) {
      celebratePhase(movieId);
    }
  };

  const handleToggleGroup = (ids, isOn, title) => {
    setManyWatched(ids, isOn);
    if (isOn) {
      toast.success(`${title}: ${ids.length} titles marked as watched`);
    }
  };

  const handleToggleExpand = (id) => {
    setExpanded((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleReset = () => {
    resetWatched();
    setIsResetOpen(false);
    toast("Progress cleared. Back to Iron Man!");
  };

  let content;
  if (isLoading) {
    content = <ListData rows={10} />;
  } else if (error) {
    content = (
      <State
        error
        size="page"
        title="The syllabus could not be loaded"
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
        Something went wrong while loading the watch list.
      </State>
    );
  } else if (!visibleMovies.length) {
    content = (
      <State
        size="page"
        title={hideWatched ? "You've watched everything here" : "Nothing matches these filters"}
        actions={
          <button
            type="button"
            className="app-btn app-btn--ghost app-btn--small"
            onClick={() => set({ priority: "", hide: "" })}
          >
            Show everything
          </button>
        }
      >
        {hideWatched
          ? "Every title in this filter is ticked off. Show watched titles again to review them."
          : "Try a wider priority filter."}
      </State>
    );
  } else if (view === "flow") {
    content = (
      <WatchFlow
        movies={visibleMovies}
        phasesById={data.phasesById}
        doomsday={data.doomsday}
        isWatched={isWatched}
        onToggleMovie={handleToggleMovie}
        onOpenMovie={(id) => set({ movie: id })}
        revealKey={revealKey}
      />
    );
  } else {
    content = (
      <SyllabusTree
        tree={data.tree}
        revealKey={revealKey}
        moviesById={data.moviesById}
        visibleIds={visibleIds}
        expanded={expanded}
        activeMovieId={openMovieId}
        isWatched={isWatched}
        onToggleExpand={handleToggleExpand}
        onToggleMovie={handleToggleMovie}
        onToggleGroup={handleToggleGroup}
        onOpenMovie={(id) => set({ movie: id })}
      />
    );
  }

  return (
    <Layouts>
      <div className="syllabus-container">
        <header className="syllabus-header">
          <div className="syllabus-header__text">
            <span className="app-eyebrow">Mission syllabus</span>
            <TextReveal
              text="The Road to Doomsday"
              className="syllabus-header__title app-display"
            />
            <p className="app-section-lead">
              Every film and series that sets up Avengers: Doomsday, in the order to watch
              them. Tick them off in the tree, follow the path in the flow, and tap any
              title for its cast and storyline.
            </p>
          </div>

          <ScrollReveal
            className="syllabus-stats"
            effect="scale"
          >
            <div className="syllabus-stats__item">
              <span className="syllabus-stats__value">
                {watchedInScope.length}
                <small>/{scopedMovies.length}</small>
              </span>
              <span className="app-label">Watched</span>
            </div>
            <div className="syllabus-stats__item">
              <span className="syllabus-stats__value">{formatHours(minutesLeft)}</span>
              <span className="app-label">Left to watch</span>
            </div>
            <div className="syllabus-stats__item syllabus-stats__item--wide">
              <div className="syllabus-stats__bar-head">
                <span className="app-label">Mission readiness</span>
                <span className="syllabus-stats__percent">{scopePercent}%</span>
              </div>
              <div className="app-progress">
                <span
                  className="app-progress__fill"
                  style={{ width: `${scopePercent}%` }}
                />
              </div>
            </div>
          </ScrollReveal>
        </header>

        <div className="syllabus-toolbar">
          <div
            className="syllabus-tabs"
            role="tablist"
            aria-label="Syllabus view"
          >
            {VIEW_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={view === tab.id}
                  className={`syllabus-tabs__tab ${view === tab.id ? "syllabus-tabs__tab--active" : ""}`}
                  onClick={() => {
                    if (view !== tab.id) {
                      set({ view: tab.id === "tree" ? "" : tab.id });
                    }
                  }}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="syllabus-filters">
            <div
              className="syllabus-segment"
              role="radiogroup"
              aria-label="Priority filter"
            >
              {PRIORITY_FILTERS.map((filter) => (
                <button
                  key={filter.label}
                  type="button"
                  role="radio"
                  aria-checked={priority === filter.value}
                  className={`syllabus-segment__item ${priority === filter.value ? "syllabus-segment__item--active" : ""}`}
                  onClick={() => set({ priority: filter.value })}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <TriCheckbox
              checked={hideWatched}
              onChange={() => set({ hide: hideWatched ? "" : "1" })}
              label="Hide watched titles"
            >
              <EyeOff size={16} />
              Hide watched
            </TriCheckbox>

            {view === "tree" && (
              <>
                <button
                  type="button"
                  className="app-btn app-btn--ghost app-btn--small"
                  onClick={() => setExpanded(new Set(ALL_GROUP_IDS))}
                >
                  <ChevronsUpDown size={16} />
                  Expand
                </button>
                <button
                  type="button"
                  className="app-btn app-btn--ghost app-btn--small"
                  onClick={() => setExpanded(new Set())}
                >
                  <ChevronsDownUp size={16} />
                  Collapse
                </button>
              </>
            )}

            <button
              type="button"
              className="app-btn app-btn--ghost app-btn--small"
              onClick={() => setIsResetOpen(true)}
              disabled={!Object.keys(watched).length}
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>

        <ul className="syllabus-legend">
          {Object.entries(PRIORITY_INFO).map(([key, info]) => (
            <li
              key={key}
              className={`syllabus-legend__item syllabus-legend__item--${key}`}
            >
              <strong>{info.label}</strong> {info.description}
            </li>
          ))}
        </ul>

        <div className="syllabus-content">{content}</div>
      </div>

      <MovieDetail
        movie={openMovie}
        orderedMovies={data?.movies || []}
        phasesById={data?.phasesById || {}}
        heroes={data?.heroes || []}
        onClose={() => set({ movie: "" })}
        onNavigate={(id) => set({ movie: id })}
      />

      <Modal
        isOpen={isResetOpen}
        toggle={() => setIsResetOpen(false)}
        centered
      >
        <ModalBody className="syllabus-reset">
          <h2 className="syllabus-reset__title app-display">Reset all progress?</h2>
          <p>
            This unticks all {Object.keys(watched).length} watched titles. It can't be
            undone.
          </p>
          <div className="syllabus-reset__actions">
            <button
              type="button"
              className="app-btn app-btn--ghost app-btn--small"
              onClick={() => setIsResetOpen(false)}
            >
              Keep my progress
            </button>
            <button
              type="button"
              className="app-btn app-btn--primary app-btn--small"
              onClick={handleReset}
            >
              Reset progress
            </button>
          </div>
        </ModalBody>
      </Modal>
    </Layouts>
  );
}

export default Syllabus;
