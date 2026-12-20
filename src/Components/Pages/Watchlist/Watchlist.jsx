import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Modal, ModalBody } from "reactstrap";
import toast from "react-hot-toast";
import { ChevronsDownUp, ChevronsUpDown, RotateCcw, EyeOff } from "lucide-react";
import Layouts from "../Layouts/Layouts";
import State from "../../common/State";
import TriCheckbox from "../../common/TriCheckbox";
import TextReveal from "../../Animations/TextReveal";
import ScrollReveal from "../../Animations/ScrollReveal";
import { ALL_WATCHLIST_GROUP_IDS, watchlistItems, watchlistTree } from "./watchlistData";
import ChecklistTree from "./ChecklistTree";
import { useChecklist } from "./useChecklist";
import "../Syllabus/syllabus.css";
import "./watchlist.css";

const KIND_FILTERS = [
  { value: "", label: "Everything" },
  { value: "movie", label: "Films" },
  { value: "series", label: "Series" },
  { value: "extras", label: "Animated, specials & shorts" },
];

function kindAllows(filter, kind) {
  if (!filter) {
    return true;
  }
  if (filter === "extras") {
    return kind === "animated" || kind === "special" || kind === "short";
  }
  return kind === filter;
}

const ALL_ITEMS = Object.values(watchlistItems);

function Watchlist() {
  // Filters live in the URL so a reload lands on the same screen.
  const [params, setParams] = useSearchParams();
  const kind = params.get("kind") || "";
  const hideChecked = params.get("hide") === "1";

  const [expanded, setExpanded] = useState(() => new Set(ALL_WATCHLIST_GROUP_IDS));
  const [isResetOpen, setIsResetOpen] = useState(false);

  const { checked, isChecked, toggle, setMany, reset } = useChecklist();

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

  // Items inside the kind filter (before "hide checked" is applied).
  const scopedItems = ALL_ITEMS.filter((item) => kindAllows(kind, item.kind));
  const checkedInScope = scopedItems.filter((item) => checked[item.id]);
  const visibleIds = new Set(
    scopedItems.filter((item) => !(hideChecked && checked[item.id])).map((item) => item.id),
  );

  // Only count ticks for titles that are still on the list.
  const checkedTotal = ALL_ITEMS.filter((item) => checked[item.id]).length;

  let scopePercent = 0;
  if (scopedItems.length) {
    scopePercent = Math.round((checkedInScope.length / scopedItems.length) * 100);
  }

  const revealKey = `${kind}-${hideChecked}-${hideChecked ? checkedInScope.length : ""}`;

  const handleToggleGroup = (ids, isOn, title) => {
    setMany(ids, isOn);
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
    reset();
    setIsResetOpen(false);
    toast("Watchlist cleared. Back to Captain America!");
  };

  let content;
  if (!visibleIds.size) {
    content = (
      <State
        size="page"
        title={hideChecked ? "You've watched everything here" : "Nothing matches these filters"}
        actions={
          <button
            type="button"
            className="app-btn app-btn--ghost app-btn--small"
            onClick={() => set({ kind: "", hide: "" })}
          >
            Show everything
          </button>
        }
      >
        {hideChecked
          ? "Every title in this filter is ticked off. Show watched titles again to review them."
          : "Try a wider filter."}
      </State>
    );
  } else {
    content = (
      <ChecklistTree
        tree={watchlistTree}
        revealKey={revealKey}
        itemsById={watchlistItems}
        visibleIds={visibleIds}
        expanded={expanded}
        isChecked={isChecked}
        onToggleExpand={handleToggleExpand}
        onToggleItem={toggle}
        onToggleGroup={handleToggleGroup}
      />
    );
  }

  return (
    <Layouts>
      <div className="syllabus-container">
        <header className="syllabus-header">
          <div className="syllabus-header__text">
            <span className="app-eyebrow">Complete watchlist</span>
            <TextReveal
              text="The Whole Marvel Multiverse"
              className="syllabus-header__title app-display"
            />
            <p className="app-section-lead">
              Every Marvel movie, Disney+ show, Netflix series, special and One-Shot, in
              story order, plus the earlier X-Men, Spider-Man and Fantastic Four universes.
              Tick them off as you go.
            </p>
          </div>

          <ScrollReveal
            className="syllabus-stats"
            effect="scale"
          >
            <div className="syllabus-stats__item">
              <span className="syllabus-stats__value">
                {checkedInScope.length}
                <small>/{scopedItems.length}</small>
              </span>
              <span className="app-label">Watched</span>
            </div>
            <div className="syllabus-stats__item">
              <span className="syllabus-stats__value">{scopedItems.length - checkedInScope.length}</span>
              <span className="app-label">Left to watch</span>
            </div>
            <div className="syllabus-stats__item syllabus-stats__item--wide">
              <div className="syllabus-stats__bar-head">
                <span className="app-label">Multiverse mastery</span>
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
            className="syllabus-segment"
            role="radiogroup"
            aria-label="Type filter"
          >
            {KIND_FILTERS.map((filter) => (
              <button
                key={filter.label}
                type="button"
                role="radio"
                aria-checked={kind === filter.value}
                className={`syllabus-segment__item ${kind === filter.value ? "syllabus-segment__item--active" : ""}`}
                onClick={() => set({ kind: filter.value })}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="syllabus-filters">
            <TriCheckbox
              checked={hideChecked}
              onChange={() => set({ hide: hideChecked ? "" : "1" })}
              label="Hide watched titles"
            >
              <EyeOff size={16} />
              Hide watched
            </TriCheckbox>

            <button
              type="button"
              className="app-btn app-btn--ghost app-btn--small"
              onClick={() => setExpanded(new Set(ALL_WATCHLIST_GROUP_IDS))}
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

            <button
              type="button"
              className="app-btn app-btn--ghost app-btn--small"
              onClick={() => setIsResetOpen(true)}
              disabled={!checkedTotal}
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>

        <div className="syllabus-content watchlist-content">{content}</div>
      </div>

      <Modal
        isOpen={isResetOpen}
        toggle={() => setIsResetOpen(false)}
        centered
      >
        <ModalBody className="syllabus-reset">
          <h2 className="syllabus-reset__title app-display">Reset the watchlist?</h2>
          <p>
            This unticks all {checkedTotal} titles on the complete watchlist. Your Watch
            Syllabus progress is not affected. It can't be undone.
          </p>
          <div className="syllabus-reset__actions">
            <button
              type="button"
              className="app-btn app-btn--ghost app-btn--small"
              onClick={() => setIsResetOpen(false)}
            >
              Keep my ticks
            </button>
            <button
              type="button"
              className="app-btn app-btn--primary app-btn--small"
              onClick={handleReset}
            >
              Reset watchlist
            </button>
          </div>
        </ModalBody>
      </Modal>
    </Layouts>
  );
}

export default Watchlist;
