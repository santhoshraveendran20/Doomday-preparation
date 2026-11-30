import { Fragment } from "react";
import { useMatches } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Menu, ChevronRight } from "lucide-react";
import { toggleMobileSidebar } from "../../redux/features/SidebarSlice";
import { useTheme, THEMES } from "../../../Themecontext";
import { useWatchProgress } from "../../common/WatchProgress";
import { movies } from "../../common/mockdata";
import ScrollProgress from "../../Animations/ScrollProgress";
import AccountMenu from "./AccountMenu";
import "./topbar.css";

function Topbar() {
  const dispatch = useDispatch();
  const matches = useMatches();
  const { theme, setTheme } = useTheme();
  const { isWatched } = useWatchProgress();

  const crumbs = matches.filter((match) => match.handle?.crumb).map((match) => match.handle.crumb(match.data));
  const watchedCount = movies.filter((movie) => isWatched(movie.id)).length;

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu"
          aria-label="Open menu"
          onClick={() => dispatch(toggleMobileSidebar())}
        >
          <Menu size={22} />
        </button>

        <nav
          className="topbar__crumbs"
          aria-label="Breadcrumb"
        >
          <span className="topbar__crumb-root">Syllabus HQ</span>
          {crumbs.map((crumb, index) => (
            <Fragment key={index}>
              <ChevronRight
                size={14}
                className="topbar__crumb-sep"
              />
              {crumb}
            </Fragment>
          ))}
        </nav>
      </div>

      <div className="topbar__right">
        <span className="topbar__watched">
          <strong>{watchedCount}</strong>/{movies.length} watched
        </span>

        <div
          className="topbar__themes"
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

        <AccountMenu />
      </div>

      <ScrollProgress />
    </header>
  );
}

export default Topbar;
