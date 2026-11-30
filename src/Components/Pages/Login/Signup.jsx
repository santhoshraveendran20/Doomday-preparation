import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { User, UserPlus } from "lucide-react";
import { useAuth } from "../../Auth/AuthContext";
import { USERNAME_RULE, firstFailedPasswordRule } from "../../Auth/authConfig";
import { findUser, normalizeUsername } from "../../Auth/userStore";
import AuthShell from "./AuthShell";
import { FormAlert, PasswordField, PasswordRules, RememberMe, SubmitButton, TextField } from "./AuthFields";

const SUBMIT_DELAY_MS = 450;

function Signup() {
  const { register } = useAuth();
  const location = useLocation();

  const [values, setValues] = useState({ username: "", password: "", confirmPassword: "" });
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const refs = {
    username: useRef(null),
    password: useRef(null),
    confirmPassword: useRef(null),
  };

  useEffect(() => {
    refs.username.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field] || errors.form) {
      setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
    }
  };

  const validate = () => {
    const next = {};
    const name = normalizeUsername(values.username);
    if (!name) {
      next.username = "Choose a username.";
    } else if (!USERNAME_RULE.pattern.test(name)) {
      next.username = USERNAME_RULE.message;
    } else if (findUser(name)) {
      next.username = "That username is taken. Try another one.";
    }

    const failedRule = firstFailedPasswordRule(values.password);
    if (!values.password) {
      next.password = "Choose a password.";
    } else if (failedRule) {
      next.password = `Password needs: ${failedRule.label.toLowerCase()}.`;
    }

    if (!values.confirmPassword) {
      next.confirmPassword = "Type the password again.";
    } else if (values.confirmPassword !== values.password) {
      next.confirmPassword = "Passwords don't match.";
    }
    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    const next = validate();
    setErrors(next);
    const firstInvalid = ["username", "password", "confirmPassword"].find((field) => next[field]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const result = register({ username: values.username, password: values.password, remember });
      setIsSubmitting(false);
      if (result.ok) {
        // <GuestOnly /> in the router moves the new user into the app.
        toast.success(`Account created. Welcome, ${result.username}!`);
        return;
      }
      setErrors({ [result.field || "form"]: result.error });
      if (result.field && refs[result.field]) {
        refs[result.field].current?.focus();
      }
    }, SUBMIT_DELAY_MS);
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Track what you've watched and climb the leaderboard."
    >
      <div
        aria-live="assertive"
        className="login__alert-slot"
      >
        {errors.form && <FormAlert>{errors.form}</FormAlert>}
      </div>

      <form
        className="login__form"
        onSubmit={handleSubmit}
        noValidate
      >
        <TextField
          ref={refs.username}
          id="signup-username"
          label="Username"
          icon={User}
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          value={values.username}
          onChange={update("username")}
          error={errors.username}
          hint="3–20 characters: letters, numbers, _ or ."
          readOnly={isSubmitting}
        />

        <PasswordField
          ref={refs.password}
          id="signup-password"
          label="Password"
          name="new-password"
          autoComplete="new-password"
          value={values.password}
          onChange={update("password")}
          error={errors.password}
          readOnly={isSubmitting}
        />

        <PasswordRules value={values.password} />

        <PasswordField
          ref={refs.confirmPassword}
          id="signup-confirm"
          label="Confirm password"
          name="confirm-password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={update("confirmPassword")}
          error={errors.confirmPassword}
          readOnly={isSubmitting}
        />

        <RememberMe
          checked={remember}
          onChange={setRemember}
        />

        <SubmitButton
          busy={isSubmitting}
          busyText="Creating account…"
        >
          <UserPlus size={18} />
          Create account
        </SubmitButton>
      </form>

      <p className="login__switch">
        Already have an account?{" "}
        <Link
          to="/login"
          replace
          state={location.state}
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export default Signup;
