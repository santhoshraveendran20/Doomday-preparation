import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, KeyRound, LogOut } from "lucide-react";
import { useAuth } from "../../Auth/AuthContext";
import ChangePasswordModal from "./ChangePasswordModal";
// The change-password form reuses the login page's field styles.
import "../Login/login.css";
import "./account-menu.css";

/* Avatar button in the top bar with "Change password" and "Sign out". */
function AccountMenu() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const onPointer = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  if (!user) {
    return null;
  }

  const initial = user.username.charAt(0).toUpperCase();

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    toast.success("Signed out");
  };

  return (
    <div
      className="account"
      ref={rootRef}
    >
      <button
        ref={triggerRef}
        type="button"
        className="account__trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
      >
        <span
          className="account__avatar"
          aria-hidden="true"
        >
          {initial}
        </span>
        <span className="account__name">{user.username}</span>
        <ChevronDown
          size={16}
          className="account__chevron"
        />
      </button>

      {isOpen && (
        <div
          className="account__menu"
          role="menu"
        >
          <div className="account__menu-head">
            <span className="app-label">Signed in as</span>
            <strong>{user.username}</strong>
          </div>
          <button
            type="button"
            role="menuitem"
            className="account__item"
            onClick={() => {
              setIsOpen(false);
              setIsPasswordOpen(true);
            }}
          >
            <KeyRound size={16} />
            Change password
          </button>
          <button
            type="button"
            role="menuitem"
            className="account__item account__item--danger"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      )}

      <ChangePasswordModal
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
      />
    </div>
  );
}

export default AccountMenu;
