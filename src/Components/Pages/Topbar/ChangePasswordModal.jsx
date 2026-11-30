import { useState } from "react";
import { Modal } from "reactstrap";
import toast from "react-hot-toast";
import { Check, X } from "lucide-react";
import { useAuth } from "../../Auth/AuthContext";
import { PASSWORD_RULES } from "../../Auth/authConfig";

const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };

function ChangePasswordModal({ isOpen, onClose }) {
  const { changePassword } = useAuth();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const close = () => {
    setValues(EMPTY);
    setErrors({});
    onClose();
  };

  const update = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!values.currentPassword) {
      nextErrors.currentPassword = "Enter your current password.";
    }
    if (!values.newPassword) {
      nextErrors.newPassword = "Enter a new password.";
    }
    if (values.confirmPassword !== values.newPassword) {
      nextErrors.confirmPassword = "Passwords don't match.";
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const result = changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });
    if (!result.ok) {
      setErrors({ [result.field || "form"]: result.error });
      return;
    }
    toast.success("Password updated");
    close();
  };

  const fields = [
    { id: "currentPassword", label: "Current password", autoComplete: "current-password" },
    { id: "newPassword", label: "New password", autoComplete: "new-password" },
    { id: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      toggle={close}
      centered
      labelledBy="change-password-title"
    >
      <form
        className="pw-modal"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="pw-modal__head">
          <h2
            id="change-password-title"
            className="pw-modal__title app-display"
          >
            Change password
          </h2>
          <button
            type="button"
            className="pw-modal__close"
            onClick={close}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {errors.form && (
          <p
            className="pw-modal__error"
            role="alert"
          >
            {errors.form}
          </p>
        )}

        {fields.map((field) => (
          <div
            key={field.id}
            className="login__field"
          >
            <label
              htmlFor={`pw-${field.id}`}
              className="login__label"
            >
              {field.label}
            </label>
            <div className={`login__input-wrap ${errors[field.id] ? "login__input-wrap--error" : ""}`}>
              <input
                id={`pw-${field.id}`}
                type="password"
                className="login__input"
                autoComplete={field.autoComplete}
                value={values[field.id]}
                onChange={update(field.id)}
                aria-invalid={Boolean(errors[field.id])}
              />
            </div>
            {errors[field.id] && <p className="login__field-error">{errors[field.id]}</p>}
          </div>
        ))}

        <ul
          className="pw-modal__rules"
          aria-label="Password requirements"
        >
          {PASSWORD_RULES.map((rule) => {
            const passed = rule.test(values.newPassword);
            return (
              <li
                key={rule.id}
                className={passed ? "pw-modal__rule--ok" : ""}
              >
                {passed ? <Check size={14} /> : <span className="pw-modal__dot" />}
                {rule.label}
              </li>
            );
          })}
        </ul>

        <div className="pw-modal__actions">
          <button
            type="button"
            className="app-btn app-btn--ghost app-btn--small"
            onClick={close}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="app-btn app-btn--primary app-btn--small"
          >
            Update password
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ChangePasswordModal;
