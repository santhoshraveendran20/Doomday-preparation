import { useEffect } from "react";
import { useSelector } from "react-redux";
import Topbar from "../Topbar/Topbar";
import Sidebar from "../Sidebar/Sidebar";
import { ScrollTrigger } from "../../Animations/gsapSetup";
import "./layout.css";

function Layouts({ children }) {
  const isCollapsed = useSelector((state) => state.sidebar.isCollapsed);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--current-sidebar-width",
      isCollapsed ? "var(--sidebar-collapsed-width)" : "var(--sidebar-width)",
    );

    // The content width changes with the sidebar, so scroll triggers must
    // re-measure once the width transition has finished.
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);
    return () => clearTimeout(timer);
  }, [isCollapsed]);

  useEffect(() => {
    // Web fonts change text height after first paint; re-measure triggers then.
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          ScrollTrigger.refresh();
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="main-container">
      <Sidebar />
      <div className={`main-column ${isCollapsed ? "collapsed" : ""}`}>
        <Topbar />
        <section className="main-section">{children}</section>
        <footer className="main-footer">
          A fan-made study guide. Not affiliated with Marvel Studios or Disney. Posters,
          stills and cast photos courtesy of The Movie Database (TMDB).
        </footer>
      </div>
    </main>
  );
}

export default Layouts;
