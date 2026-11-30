import { NavLink, useMatches } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { SidebarData } from "./SidebarData";
import { toggleSidebar, closeMobileSidebar } from "../../redux/features/SidebarSlice";
import { useWatchProgress } from "../../common/WatchProgress";
import { movies } from "../../common/mockdata";
import SealLogo from "../../common/SealLogo";
import "./sidebar.css";

const ESSENTIAL_IDS = movies.filter((movie) => movie.priority === "essential").map((movie) => movie.id);

function Sidebar() {
  const dispatch = useDispatch();
  const isCollapsed = useSelector((state) => state.sidebar.isCollapsed);
  const isMobileOpen = useSelector((state) => state.sidebar.isMobileOpen);
  const { isWatched } = useWatchProgress();
  const matches = useMatches();

  // The deepest route that declares an activeMenuId wins.
  let activeMenuId = "";
  matches.forEach((match) => {
    if (match.handle?.activeMenuId) {
      activeMenuId = match.handle.activeMenuId;
    }
  });

  const essentialsDone = ESSENTIAL_IDS.filter((id) => isWatched(id)).length;
  const essentialPercent = Math.round((essentialsDone / ESSENTIAL_IDS.length) * 100);

  const closeOnMobile = () => {
    dispatch(closeMobileSidebar());
  };

  return (
    <>
      <button
        type="button"
        className={`sidebar-backdrop ${isMobileOpen ? "sidebar-backdrop--show" : ""}`}
        aria-label="Close menu"
        onClick={closeOnMobile}
        tabIndex={isMobileOpen ? 0 : -1}
      />

      <aside
        className={`sidebar ${isCollapsed ? "sidebar--collapsed" : ""} ${isMobileOpen ? "sidebar--open" : ""}`}
        aria-label="Main navigation"
      >
        <NavLink
          to="/"
          className="sidebar-brand"
          onClick={closeOnMobile}
        >
          <span className="sidebar-brand__mark">
            <SealLogo />
          </span>
          <span className="sidebar-brand__text">
            <span className="sidebar-brand__title">Doomsday</span>
            <span className="sidebar-brand__subtitle">Watch Syllabus</span>
          </span>
        </NavLink>

        <nav className="sidebar-nav">
          {SidebarData.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeMenuId;

            return (
              <NavLink
                key={item.id}
                to={item.link}
                className={`sidebar-nav__item ${isActive ? "sidebar-nav__item--active" : ""}`}
                onClick={closeOnMobile}
                title={isCollapsed ? item.navItem : undefined}
              >
                <span className="sidebar-nav__icon">
                  <Icon size={20} />
                </span>
                <span className="sidebar-nav__text">
                  <span className="sidebar-nav__label">{item.navItem}</span>
                  <span className="sidebar-nav__caption">{item.caption}</span>
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-progress">
          <div className="sidebar-progress__head">
            <span className="sidebar-progress__label">Essentials</span>
            <span className="sidebar-progress__count">
              {essentialsDone}/{ESSENTIAL_IDS.length}
            </span>
          </div>
          <div className="sidebar-progress__track">
            <span
              className="sidebar-progress__fill"
              style={{ width: `${essentialPercent}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          className="sidebar-collapse"
          onClick={() => dispatch(toggleSidebar())}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
          <span className="sidebar-collapse__text">Collapse</span>
        </button>
      </aside>
    </>
  );
}

export default Sidebar;
