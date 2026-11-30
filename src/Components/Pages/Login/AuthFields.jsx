import { forwardRef, useState } from "react";
import { AlertTriangle, Check, Eye, EyeOff, Lock } from "lucide-react";
import { PASSWORD_RULES } from "../../Auth/authConfig";

/* Form pieces shared by the Sign in and Create account pages. */

export const TextField = forwardRef(function TextField(
  { id, label, icon: Icon, error, hint, ...inputProps },
  ref,
) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="login__field">
      <label
        htmlFor={id}
        className="login__label"
      >
        {label}
      </label>
      <div className={`login__input-wrap ${error ? "login__input-wrap--error" : ""}`}>
        {Icon && (
          <Icon
            size={18}
            className="login__input-icon"
          />
        )}
        <input
          ref={ref}
          id={id}
          className="login__input"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...inputProps}
        />
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="login__field-error"
        >
          {error}
        </p>
      )}
      {hint && !error && (
        <p
          id={`${id}-hint`}
          className="login__help"
        >
          {hint}
        </p>
      )}
    </div>
  );
});

/* Password input with a show/hide button and a Caps Lock warning. */
export const PasswordField = forwardRef(function PasswordField({ id, label, error, ...inputProps }, ref) {
  const [show, setShow] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const handleKey = (event) => {
    if (typeof event.getModifierState === "function") {
      setCapsLock(event.getModifierState("CapsLock"));
    }
  };

  const describedBy = [error && `${id}-error`, capsLock && `${id}-caps`].filter(Boolean).join(" ") || undefined;

  return (
    <div className="login__field">
      <label
        htmlFor={id}
        className="login__label"
      >
        {label}
      </label>
      <div className={`login__input-wrap ${error ? "login__input-wrap--error" : ""}`}>
        <Lock
          size={18}
          className="login__input-icon"
        />
        <input
          ref={ref}
          id={id}
          type={show ? "text" : "password"}
          className="login__input"
          onKeyDown={handleKey}
          onKeyUp={handleKey}
          onBlur={() => setCapsLock(false)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...inputProps}
        />
        <button
          type="button"
          className="login__reveal"
          onClick={() => setShow((value) => !value)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="login__field-error"
        >
          {error}
        </p>
      )}
      {capsLock && (
        <p
          id={`${id}-caps`}
          className="login__hint"
        >
          Caps Lock is on.
        </p>
      )}
    </div>
  );
});

/* Live checklist of the password rules. */
export function PasswordRules({ value }) {
  return (
    <ul
      className="pw-rules"
      aria-label="Password requirements"
    >
      {PASSWORD_RULES.map((rule) => {
        const passed = rule.test(value);
        return (
          <li
            key={rule.id}
            className={passed ? "pw-rules__ok" : ""}
          >
            {passed ? <Check size={14} /> : <span className="pw-rules__dot" />}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}

export function FormAlert({ children }) {
  return (
    <p
      className="login__alert"
      role="alert"
    >
      <AlertTriangle size={18} />
      <span>{children}</span>
    </p>
  );
}

export function RememberMe({ checked, onChange }) {
  return (
    <label className="login__remember">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>Keep me signed in for 7 days</span>
    </label>
  );
}

export function SubmitButton({ busy, busyText, children, disabled }) {
  return (
    <button
      type="submit"
      className="app-btn app-btn--primary login__submit"
      disabled={busy || disabled}
    >
      {busy ? (
        <>
          <span
            className="login__spinner"
            aria-hidden="true"
          />
          {busyText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
