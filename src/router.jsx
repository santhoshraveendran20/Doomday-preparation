import {
  createBrowserRouter,
  NavLink,
  Outlet,
  ScrollRestoration,
  useRouteError,
} from "react-router-dom";
import concat from "lodash/concat";
import Dashboard from "./Components/Pages/Dashboard/Dashboard";
import Syllabus from "./Components/Pages/Syllabus/Syllabus";
import Watchlist from "./Components/Pages/Watchlist/Watchlist";
import Heroes from "./Components/Pages/Heroes/Heroes";
import Doomsday from "./Components/Pages/Doomsday/Doomsday";
import NotFound from "./Components/Pages/ErrorPages/NotFound/NotFound";
import Login from "./Components/Pages/Login/Login";
import Signup from "./Components/Pages/Login/Signup";
import Leaderboard from "./Components/Pages/Leaderboard/Leaderboard";
import { RequireAuth, GuestOnly } from "./Components/Auth/RouteGuards";

const DashBoardRouter = [
  {
    path: "/",
    handle: {
      crumb: () => (
        <NavLink to="/" className="breadcrumb-link">
          Mission Briefing
        </NavLink>
      ),
      activeMenuId: "dashboard",
    },
    children: [{ index: true, element: <Dashboard /> }],
  },
];

const SyllabusRouter = [
  {
    path: "/syllabus",
    handle: {
      crumb: () => (
        <NavLink to="/syllabus" className="breadcrumb-link">
          Watch Syllabus
        </NavLink>
      ),
      activeMenuId: "syllabus",
    },
    children: [{ index: true, element: <Syllabus /> }],
  },
];

const WatchlistRouter = [
  {
    path: "/watchlist",
    handle: {
      crumb: () => (
        <NavLink to="/watchlist" className="breadcrumb-link">
          Complete Watchlist
        </NavLink>
      ),
      activeMenuId: "watchlist",
    },
    children: [{ index: true, element: <Watchlist /> }],
  },
];

const HeroesRouter = [
  {
    path: "/heroes",
    handle: {
      crumb: () => (
        <NavLink to="/heroes" className="breadcrumb-link">
          Hero Roster
        </NavLink>
      ),
      activeMenuId: "heroes",
    },
    children: [{ index: true, element: <Heroes /> }],
  },
];

const DoomsdayRouter = [
  {
    path: "/doomsday",
    handle: {
      crumb: () => (
        <NavLink to="/doomsday" className="breadcrumb-link">
          Avengers: Doomsday
        </NavLink>
      ),
      activeMenuId: "doomsday",
    },
    children: [{ index: true, element: <Doomsday /> }],
  },
];

const LeaderboardRouter = [
  {
    path: "/leaderboard",
    handle: {
      crumb: () => (
        <NavLink to="/leaderboard" className="breadcrumb-link">
          Leaderboard
        </NavLink>
      ),
      activeMenuId: "leaderboard",
    },
    children: [{ index: true, element: <Leaderboard /> }],
  },
];

// The root route only restores scroll position between pages.
function RootRoute() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  );
}

export const router = createBrowserRouter(
  [
    {
      element: <RootRoute />,
      errorElement: <ErrorBoundary />,
      children: [
        // Public: only reachable while signed out.
        {
          element: <GuestOnly />,
          children: [
            { path: "/login", element: <Login /> },
            { path: "/signup", element: <Signup /> },
          ],
        },
        // Private: everything else needs a signed-in user.
        {
          element: <RequireAuth />,
          children: concat(DashBoardRouter, SyllabusRouter, WatchlistRouter, HeroesRouter, DoomsdayRouter, LeaderboardRouter, [
            { path: "*", element: <NotFound /> },
          ]),
        },
      ],
    },
  ],
  { basename: "/" },
);

function ErrorBoundary() {
  const error = useRouteError();
  console.error(error);
  return <NotFound />;
}

export default router;
