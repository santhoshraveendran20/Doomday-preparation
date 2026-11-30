import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { AlertTriangle, Eye, EyeOff, Lock, LogIn, User } from "lucide-react";
import { useAuth, getLockRemainingMs } from "../../Auth/AuthContext";
import { useTheme, THEMES } from "../../../Themecontext";
import { doomsday, DOOMSDAY_RELEASE } from "../../common/mockdata";
import { imageUrl } from "../../common/images";
import SealLogo from "../../common/SealLogo";
import Countdown from "../../common/Countdown";
import "../Topbar/topbar.css";
import "./login.css";

// A short pause on submit: feels deliberate and slows down guessing.
const SUBMIT_DELAY_MS = 450;

function Login() {
  const { login } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockMs, setLockMs] = useState(getLockRemainingMs);

  const usernameRef = useRef(null);
  const passwordRef = useRef(null);

  const isLocked = lockMs > 0;
  const lockSeconds = Math.ceil(lockMs / 1000);
  const sessionExpired = location.state?.reason === "expired";

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  // Tick the lockout countdown down to zero.
  useEffect(() => {
    if (!isLocked) {
      return undefined;
    }
    const timer = setInterval(() => {
      const remaining = getLockRemainingMs();
      setLockMs(remaining);
      if (remaining <= 0) {
        setFormError("");
      }
    }, 250);
    return () => clearInterval(timer);
  }, [isLocked]);

  const handleKey = (event) => {
    if (typeof event.getModifierState === "function") {
      setCapsLock(event.getModifierState("CapsLock"));
    }
  };

  const validate = () => {
    const errors = {};
    if (!username.trim()) {
      errors.username = "Enter your username.";
    }
    if (!password) {
      errors.password = "Enter your password.";
    }
    return errors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting || isLocked) {
      return;
    }

    const errors = validate();
    setFieldErrors(errors);
    setFormError("");
    if (errors.username) {
      usernameRef.current?.focus();
      return;
    }
    if (errors.password) {
      passwordRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const result = login({ username, password, remember });
      setIsSubmitting(false);

      if (result.ok) {
        // <GuestOnly /> in the router sends the user on to where they were going.
        toast.success(`Welcome back, ${username.trim()}`);
        return;
      }

      setPassword("");
      passwordRef.current?.focus();

      if (result.reason === "locked") {
        setLockMs(result.lockMs);
        setFormError("Too many wrong attempts.");
        return;
      }

      setFormError(
        result.attemptsLeft <= 2
          ? `Incorrect username or password. ${result.attemptsLeft} ${result.attemptsLeft === 1 ? "try" : "tries"} left before a short lockout.`
          : "Incorrect username or password.",
      );
    }, SUBMIT_DELAY_MS);
  };

  const backdrop = imageUrl(doomsday.backdrop, "w1280");

  return (
    <main className="login">
      <section
        className="login__showcase"
        aria-hidden="true"
      >
        {backdrop && (
          <img
            className="login__backdrop"
            src={backdrop}
            alt=""
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        )}
        <div className="login__showcase-inner">
          <span className="login__seal">
            <SealLogo />
          </span>
          <div>
            <p className="app-eyebrow">Syllabus HQ</p>
            <h1 className="login__headline app-display">Doomsday is coming.</h1>
            <p className="login__lead">
              Every film and series to watch before {doomsday.title}, in order — with your progress saved as you go.
            </p>
          </div>
          <div className="login__countdown">
            <span className="app-label">Until release</span>
            <Countdown
              target={DOOMSDAY_RELEASE}
              size="compact"
            />
          </div>
        </div>
      </section>

      <section className="login__panel">
        <div
          className="topbar__themes login__themes"
          role="radiogroup"
          aria-label="Visual theme"
        >
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={theme === item.id}
              className={`topbar__theme topbar__theme--${item.id.toLowerCase()} ${theme === item.id ? "topbar__theme--active" : ""}`}
              onClick={() => setTheme(item.id)}
              title={item.hint}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="login__card">
          <div className="login__card-head">
            <span className="login__seal login__seal--small">
              <SealLogo />
            </span>
            <h2 className="login__title app-display">Sign in</h2>
            <p className="login__subtitle">Enter your credentials to open the watch syllabus.</p>
          </div>

          {sessionExpired && !formError && (
            <p
              className="login__notice"
              role="status"
            >
              Your session ended. Please sign in again.
            </p>
          )}

          <div
            aria-live="assertive"
            className="login__alert-slot"
          >
            {(formError || isLocked) && (
              <p
                className="login__alert"
                role="alert"
              >
                <AlertTriangle size={18} />
                <span>
                  {formError || "Too many wrong attempts."}
                  {isLocked && ` Try again in ${lockSeconds}s.`}
                </span>
              </p>
            )}
          </div>

          <form
            className="login__form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="login__field">
              <label
                htmlFor="login-username"
                className="login__label"
              >
                Username
              </label>
              <div className={`login__input-wrap ${fieldErrors.username ? "login__input-wrap--error" : ""}`}>
                <User
                  size={18}
                  className="login__input-icon"
                />
                <input
                  ref={usernameRef}
                  id="login-username"
                  name="username"
                  type="text"
                  className="login__input"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    if (fieldErrors.username) {
                      setFieldErrors((prev) => ({ ...prev, username: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.username)}
                  aria-describedby={fieldErrors.username ? "login-username-error" : undefined}
                  readOnly={isSubmitting}
                />
              </div>
              {fieldErrors.username && (
                <p
                  id="login-username-error"
                  className="login__field-error"
                >
                  {fieldErrors.username}
                </p>
              )}
            </div>

            <div className="login__field">
              <label
                htmlFor="login-password"
                className="login__label"
              >
                Password
              </label>
              <div className={`login__input-wrap ${fieldErrors.password ? "login__input-wrap--error" : ""}`}>
                <Lock
                  size={18}
                  className="login__input-icon"
                />
                <input
                  ref={passwordRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  className="login__input"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  onKeyDown={handleKey}
                  onKeyUp={handleKey}
                  onBlur={() => setCapsLock(false)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    [fieldErrors.password && "login-password-error", capsLock && "login-caps"]
                      .filter(Boolean)
                      .join(" ") || undefined
                  }
                  readOnly={isSubmitting}
                />
                <button
                  type="button"
                  className="login__reveal"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p
                  id="login-password-error"
                  className="login__field-error"
                >
                  {fieldErrors.password}
                </p>
              )}
              {capsLock && (
                <p
                  id="login-caps"
                  className="login__hint"
                >
                  Caps Lock is on.
                </p>
              )}
            </div>

            <label className="login__remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Keep me signed in for 7 days</span>
            </label>

            <button
              type="submit"
              className="app-btn app-btn--primary login__submit"
              disabled={isSubmitting || isLocked}
            >
              {isSubmitting ? (
                <>
                  <span
                    className="login__spinner"
                    aria-hidden="true"
                  />
                  Signing in…
                </>
              ) : isLocked ? (
                `Locked · ${lockSeconds}s`
              ) : (
                <>
                  <LogIn size={18} />
                  Sign in
                </>
              )}
            </button>
          </form>
        </div>

        <p className="login__footer">
          A fan-made study guide. Not affiliated with Marvel Studios or Disney.
        </p>
      </section>
    </main>
  );
}

export default Login;
