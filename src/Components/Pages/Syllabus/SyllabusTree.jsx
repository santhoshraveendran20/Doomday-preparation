import { ChevronRight } from "lucide-react";
import TriCheckbox from "../../common/TriCheckbox";
import PriorityChip, { TypeChip } from "../../common/PriorityChip";
import Poster from "../../common/Poster";
import ScrollReveal from "../../Animations/ScrollReveal";
import { formatRuntime } from "../../common/format";

// Every movie id under a node, in tree order.
export function getLeafIds(node) {
  if (node.movieIds) {
    return node.movieIds;
  }
  return node.children.flatMap(getLeafIds);
}

// Indent is the one inline style allowed: it depends on the tree depth.
function indentFor(depth) {
  return { paddingLeft: 12 + depth * 28 };
}

function TreeLeaf({ movie, depth, watched, active, onToggleMovie, onOpenMovie }) {
  return (
    <li className={`syllabus-tree__leaf ${watched ? "syllabus-tree__leaf--watched" : ""} ${active ? "syllabus-tree__leaf--active" : ""}`}>
      <div
        className="syllabus-tree__row syllabus-tree__row--leaf"
        style={indentFor(depth)}
      >
        <TriCheckbox
          checked={watched}
          onChange={() => onToggleMovie(movie.id)}
          label={`Mark ${movie.title} as watched`}
        />

        <button
          type="button"
          className="syllabus-tree__movie"
          onClick={() => onOpenMovie(movie.id)}
        >
          <span className="syllabus-tree__order">{String(movie.order).padStart(2, "0")}</span>
          <Poster
            item={movie}
            size="thumb"
          />
          <span className="syllabus-tree__movie-text">
            <span className="syllabus-tree__movie-title">{movie.title}</span>
            <span className="syllabus-tree__movie-meta">
              {movie.year} · {formatRuntime(movie.runtime, movie.type)} · {movie.director}
            </span>
          </span>
        </button>

        <span className="syllabus-tree__chips">
          <TypeChip
            type={movie.type}
            episodes={movie.episodes}
          />
          <PriorityChip priority={movie.priority} />
        </span>
      </div>
    </li>
  );
}

function TreeGroup({
  node,
  depth,
  moviesById,
  visibleIds,
  expanded,
  activeMovieId,
  isWatched,
  onToggleExpand,
  onToggleMovie,
  onToggleGroup,
  onOpenMovie,
}) {
  const leafIds = getLeafIds(node).filter((id) => visibleIds.has(id));
  if (!leafIds.length) {
    return null;
  }

  const watchedCount = leafIds.filter((id) => isWatched(id)).length;
  const allDone = watchedCount === leafIds.length;
  const someDone = watchedCount > 0 && !allDone;
  const isOpen = expanded.has(node.id);
  const percent = Math.round((watchedCount / leafIds.length) * 100);
  const panelId = `tree-panel-${node.id}`;

  let subtitle = node.subtitle;
  if (node.years) {
    subtitle = `${node.subtitle} · ${node.years}`;
  }

  return (
    <li className={`syllabus-tree__group syllabus-tree__group--level-${depth} ${allDone ? "syllabus-tree__group--done" : ""}`}>
      <div
        className="syllabus-tree__row syllabus-tree__row--group"
        style={indentFor(depth)}
      >
        <button
          type="button"
          className={`syllabus-tree__toggle ${isOpen ? "syllabus-tree__toggle--open" : ""}`}
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-label={isOpen ? `Collapse ${node.title}` : `Expand ${node.title}`}
          onClick={() => onToggleExpand(node.id)}
        >
          <ChevronRight size={18} />
        </button>

        <TriCheckbox
          checked={allDone}
          indeterminate={someDone}
          onChange={() => onToggleGroup(leafIds, !allDone, node.title)}
          label={`Mark everything in ${node.title} as watched`}
          size={depth === 0 ? "large" : ""}
        />

        <button
          type="button"
          className="syllabus-tree__group-title"
          onClick={() => onToggleExpand(node.id)}
        >
          <span className="syllabus-tree__group-name">{node.title}</span>
          <span className="syllabus-tree__group-sub">{subtitle}</span>
        </button>

        <span className="syllabus-tree__group-progress">
          <span className="syllabus-tree__group-count">
            {watchedCount}/{leafIds.length}
          </span>
          <span className="syllabus-tree__group-bar">
            <span
              className="syllabus-tree__group-fill"
              style={{ width: `${percent}%` }}
            />
          </span>
        </span>
      </div>

      <div
        id={panelId}
        className={`syllabus-tree__collapse ${isOpen ? "syllabus-tree__collapse--open" : ""}`}
        inert={isOpen ? undefined : ""}
      >
        <div className="syllabus-tree__collapse-inner">
          <ul className={`syllabus-tree__children syllabus-tree__children--level-${depth}`}>
            {node.children &&
              node.children.map((child) => (
                <TreeGroup
                  key={child.id}
                  node={child}
                  depth={depth + 1}
                  moviesById={moviesById}
                  visibleIds={visibleIds}
                  expanded={expanded}
                  activeMovieId={activeMovieId}
                  isWatched={isWatched}
                  onToggleExpand={onToggleExpand}
                  onToggleMovie={onToggleMovie}
                  onToggleGroup={onToggleGroup}
                  onOpenMovie={onOpenMovie}
                />
              ))}

            {node.movieIds &&
              leafIds.map((id) => (
                <TreeLeaf
                  key={id}
                  movie={moviesById[id]}
                  depth={depth + 1}
                  watched={isWatched(id)}
                  active={activeMovieId === id}
                  onToggleMovie={onToggleMovie}
                  onOpenMovie={onOpenMovie}
                />
              ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

function SyllabusTree({ tree, revealKey, ...rest }) {
  return (
    <ScrollReveal
      as="ul"
      className="syllabus-tree"
      selector=":scope > li"
      effect="rise"
      stagger={0.12}
      deps={[revealKey]}
    >
      {tree.map((saga) => (
        <TreeGroup
          key={saga.id}
          node={saga}
          depth={0}
          {...rest}
        />
      ))}
    </ScrollReveal>
  );
}

export default SyllabusTree;
