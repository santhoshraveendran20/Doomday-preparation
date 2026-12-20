import { ChevronRight, Info } from "lucide-react";
import TriCheckbox from "../../common/TriCheckbox";
import Poster from "../../common/Poster";
import ScrollReveal from "../../Animations/ScrollReveal";
import { KIND_LABELS } from "./watchlistData";

// Every item id under a node, in list order.
export function getItemIds(node) {
  if (node.itemIds) {
    return node.itemIds;
  }
  return node.children.flatMap(getItemIds);
}

// Indent is the one inline style allowed: it depends on the tree depth.
function indentFor(depth) {
  return { paddingLeft: 12 + depth * 28 };
}

function ChecklistLeaf({ item, depth, checked, onToggleItem }) {
  return (
    <li className={`syllabus-tree__leaf ${checked ? "syllabus-tree__leaf--watched" : ""}`}>
      <div
        className="syllabus-tree__row syllabus-tree__row--leaf watchlist-leaf"
        style={indentFor(depth)}
      >
        <TriCheckbox
          checked={checked}
          onChange={() => onToggleItem(item.id)}
          label={`Mark ${item.title} as watched`}
        />

        <button
          type="button"
          className="syllabus-tree__movie"
          onClick={() => onToggleItem(item.id)}
          aria-hidden="true"
          tabIndex={-1}
        >
          <span className="syllabus-tree__order">{String(item.order).padStart(2, "0")}</span>
          <Poster
            item={item}
            size="thumb"
          />
          <span className="syllabus-tree__movie-text">
            <span className="syllabus-tree__movie-title">{item.title}</span>
            {item.meta && <span className="syllabus-tree__movie-meta">{item.meta}</span>}
          </span>
        </button>

        <span className="syllabus-tree__chips">
          <span className={`type-chip watchlist-kind watchlist-kind--${item.kind}`}>
            {KIND_LABELS[item.kind] || KIND_LABELS.movie}
          </span>
        </span>
      </div>
    </li>
  );
}

function ChecklistGroup({
  node,
  depth,
  itemsById,
  visibleIds,
  expanded,
  isChecked,
  onToggleExpand,
  onToggleItem,
  onToggleGroup,
}) {
  const itemIds = getItemIds(node).filter((id) => visibleIds.has(id));
  if (!itemIds.length) {
    return null;
  }

  const checkedCount = itemIds.filter((id) => isChecked(id)).length;
  const allDone = checkedCount === itemIds.length;
  const someDone = checkedCount > 0 && !allDone;
  const isOpen = expanded.has(node.id);
  const percent = Math.round((checkedCount / itemIds.length) * 100);
  const panelId = `watchlist-panel-${node.id}`;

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
          onChange={() => onToggleGroup(itemIds, !allDone, node.title)}
          label={`Mark everything in ${node.title} as watched`}
          size={depth === 0 ? "large" : ""}
        />

        <button
          type="button"
          className="syllabus-tree__group-title"
          onClick={() => onToggleExpand(node.id)}
        >
          <span className="syllabus-tree__group-name">{node.title}</span>
          <span className="syllabus-tree__group-sub">{node.subtitle}</span>
        </button>

        <span className="syllabus-tree__group-progress">
          <span className="syllabus-tree__group-count">
            {checkedCount}/{itemIds.length}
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
          {node.note && (
            <p
              className="watchlist-note"
              style={indentFor(depth + 1)}
            >
              <Info size={16} />
              {node.note}
            </p>
          )}

          <ul className={`syllabus-tree__children syllabus-tree__children--level-${depth}`}>
            {node.children &&
              node.children.map((child) => (
                <ChecklistGroup
                  key={child.id}
                  node={child}
                  depth={depth + 1}
                  itemsById={itemsById}
                  visibleIds={visibleIds}
                  expanded={expanded}
                  isChecked={isChecked}
                  onToggleExpand={onToggleExpand}
                  onToggleItem={onToggleItem}
                  onToggleGroup={onToggleGroup}
                />
              ))}

            {node.itemIds &&
              itemIds.map((id) => (
                <ChecklistLeaf
                  key={id}
                  item={itemsById[id]}
                  depth={depth + 1}
                  checked={isChecked(id)}
                  onToggleItem={onToggleItem}
                />
              ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

function ChecklistTree({ tree, revealKey, ...rest }) {
  return (
    <ScrollReveal
      as="ul"
      className="syllabus-tree"
      selector=":scope > li"
      effect="rise"
      stagger={0.12}
      deps={[revealKey]}
    >
      {tree.map((section) => (
        <ChecklistGroup
          key={section.id}
          node={section}
          depth={0}
          {...rest}
        />
      ))}
    </ScrollReveal>
  );
}

export default ChecklistTree;
