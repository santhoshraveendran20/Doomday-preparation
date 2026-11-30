import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { LogIn, User } from "lucide-react";
import { useAuth, getLockRemainingMs } from "../../Auth/AuthContext";
import AuthShell from "./AuthShell";
import { FormAlert, PasswordField, RememberMe, SubmitButton, TextField } from "./AuthFields";

// A short pause on submit: feels deliberate and slows down guessing.
const SUBMIT_DELAY_MS = 450;

function Login() {
  const { login } = useAuth();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, setTick] = useState(0);

  const usernameRef = useRef(null);
  const passwordRef = useRef(null);

  // Lockouts are per username, so this follows whatever is typed.
  const lockMs = getLockRemainingMs(username);
  const isLocked = lockMs > 0;
  const lockSeconds = Math.ceil(lockMs / 1000);
  const sessionExpired = location.state?.reason === "expired";

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  // Re-render while locked so the countdown ticks down.
  useEffect(() => {
    if (!isLocked) {
      return undefined;
    }
    const timer = setInterval(() => setTick((value) => value + 1), 250);
    return () => clearInterval(timer);
  }, [isLocked]);

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting || isLocked) {
      return;
    }

    const errors = {};
    if (!username.trim()) {
      errors.username = "Enter your username.";
    }
    if (!password) {
      errors.password = "Enter your password.";
    }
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
        toast.success(`Welcome back, ${username.trim().toLowerCase()}`);
        return;
      }

      setPassword("");
      passwordRef.current?.focus();

      if (result.reason === "invalid") {
        setFormError(
          result.attemptsLeft <= 2
            ? `Incorrect username or password. ${result.attemptsLeft} ${result.attemptsLeft === 1 ? "try" : "tries"} left before a short lockout.`
            : "Incorrect username or password.",
        );
      }
      // "locked" is shown from the lock countdown itself.
    }, SUBMIT_DELAY_MS);
  };

  return (
    <AuthShell
      title="Sign in"
      subtitle="Enter your credentials to open the watch syllabus."
    >
      {sessionExpired && !formError && !isLocked && (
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
        {isLocked ? (
          <FormAlert>Too many wrong attempts. Try again in {lockSeconds}s.</FormAlert>
        ) : (
          formError && <FormAlert>{formError}</FormAlert>
        )}
      </div>

      <form
        className="login__form"
        onSubmit={handleSubmit}
        noValidate
      >
        <TextField
          ref={usernameRef}
          id="login-username"
          label="Username"
          icon={User}
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            clearFieldError("username");
          }}
          error={fieldErrors.username}
          readOnly={isSubmitting}
        />

        <PasswordField
          ref={passwordRef}
          id="login-password"
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearFieldError("password");
          }}
          error={fieldErrors.password}
          readOnly={isSubmitting}
        />

        <RememberMe
          checked={remember}
          onChange={setRemember}
        />

        <SubmitButton
          busy={isSubmitting}
          busyText="Signing in…"
          disabled={isLocked}
        >
          {isLocked ? (
            `Locked · ${lockSeconds}s`
          ) : (
            <>
              <LogIn size={18} />
              Sign in
            </>
          )}
        </SubmitButton>
      </form>

      <p className="login__switch">
        New here?{" "}
        <Link
          to="/signup"
          replace
          state={location.state}
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export default Login;
