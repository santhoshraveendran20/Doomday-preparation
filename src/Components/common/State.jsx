import { CircleAlert, Inbox } from "lucide-react";
import "./state.css";

// size: "" for a panel, "page" for a whole page, "compact" for a list
function State({ title, children, error = false, icon, size = "", actions = null }) {
  let fallbackIcon = <Inbox size={size === "page" ? 30 : 24} />;
  if (error) {
    fallbackIcon = <CircleAlert size={size === "page" ? 30 : 24} />;
  }

  return (
    <div
      className={`state ${error ? "error" : ""} ${size}`}
      role={error ? "alert" : undefined}
    >
      <span className="state-icon">{icon || fallbackIcon}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {actions && <div className="state-actions">{actions}</div>}
    </div>
  );
}

export default State;
