import { useEffect, useRef } from "react";
import { Check, Minus } from "lucide-react";
import "./tricheck.css";

/*
 * A real <input type="checkbox"> (keyboard + screen reader friendly) with a
 * themed box on top. `indeterminate` can only be set through the DOM
 * property, not an attribute, hence the ref. Optional children render as
 * clickable text beside the box.
 */
function TriCheckbox({ checked, indeterminate = false, onChange, label, size = "", children }) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate && !checked;
    }
  }, [indeterminate, checked]);

  return (
    <label className={`tri-check ${size ? `tri-check--${size}` : ""}`}>
      <input
        ref={inputRef}
        type="checkbox"
        className="tri-check__input"
        checked={checked}
        onChange={onChange}
        aria-label={children ? undefined : label}
      />
      <span
        className="tri-check__box"
        aria-hidden="true"
      >
        <Check
          className="tri-check__icon tri-check__icon--check"
          size={14}
          strokeWidth={3.5}
        />
        <Minus
          className="tri-check__icon tri-check__icon--minus"
          size={14}
          strokeWidth={3.5}
        />
      </span>
      {children && <span className="tri-check__text">{children}</span>}
    </label>
  );
}

export default TriCheckbox;
