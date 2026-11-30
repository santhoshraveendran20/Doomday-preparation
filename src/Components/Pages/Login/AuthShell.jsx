import { NavLink, useLocation } from "react-router-dom";
import { useTheme, THEMES } from "../../../Themecontext";
import { doomsday, DOOMSDAY_RELEASE } from "../../common/mockdata";
import { imageUrl } from "../../common/images";
import SealLogo from "../../common/SealLogo";
import Countdown from "../../common/Countdown";
import "../Topbar/topbar.css";
import "./login.css";

/*
 * The frame shared by the Sign in and Create account pages: poster showcase
 * on the left, theme switcher + form card on the right.
 */
function AuthShell({ title, subtitle, children }) {
  const { theme, setTheme } = useTheme();
  const location = useLocation();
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
              Every film and series to watch before {doomsday.title}, in order. Tick them off, and climb the
              leaderboard by watching the most.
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
          <nav
            className="login__tabs"
            aria-label="Account"
          >
            {/* state carries "where to go after signing in" between the two pages */}
            <NavLink
              to="/login"
              replace
              state={location.state}
              className={({ isActive }) => `login__tab ${isActive ? "login__tab--active" : ""}`}
            >
              Sign in
            </NavLink>
            <NavLink
              to="/signup"
              replace
              state={location.state}
              className={({ isActive }) => `login__tab ${isActive ? "login__tab--active" : ""}`}
            >
              Create account
            </NavLink>
          </nav>

          <div className="login__card-head">
            <span className="login__seal login__seal--small">
              <SealLogo />
            </span>
            <h2 className="login__title app-display">{title}</h2>
            <p className="login__subtitle">{subtitle}</p>
          </div>

          {children}
        </div>

        <p className="login__footer">A fan-made study guide. Not affiliated with Marvel Studios or Disney.</p>
      </section>
    </main>
  );
}

export default AuthShell;
