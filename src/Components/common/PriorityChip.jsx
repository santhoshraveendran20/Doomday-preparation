import { PRIORITY_INFO } from "./mockdata";
import "./chips.css";

const PRIORITY_CLASS = {
  essential: "priority-chip--essential",
  recommended: "priority-chip--recommended",
  optional: "priority-chip--optional",
};

function PriorityChip({ priority }) {
  const info = PRIORITY_INFO[priority] || PRIORITY_INFO.optional;
  const modifier = PRIORITY_CLASS[priority] || PRIORITY_CLASS.optional;

  return (
    <span
      className={`priority-chip ${modifier}`}
      title={info.description}
    >
      {info.label}
    </span>
  );
}

export function TypeChip({ type, episodes }) {
  if (type === "series") {
    return <span className="type-chip">Series · {episodes} ep</span>;
  }
  return <span className="type-chip">Film</span>;
}

export default PriorityChip;
