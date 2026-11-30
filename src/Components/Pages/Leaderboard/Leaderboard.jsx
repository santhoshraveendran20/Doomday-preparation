import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Crown, Info, ListTree, Medal, Trophy } from "lucide-react";
import Layouts from "../Layouts/Layouts";
import TextReveal from "../../Animations/TextReveal";
import { useAuth } from "../../Auth/AuthContext";
import { useWatchProgress } from "../../common/WatchProgress";
import { formatHours, formatRelative } from "../../common/format";
import { USERS_KEY, WATCHED_KEY_PREFIX } from "../../Auth/authConfig";
import { getStandings, TOTAL_ESSENTIALS, TOTAL_TITLES } from "./standings";
import "./leaderboard.css";

// Podium shows 2nd, 1st, 3rd from left to right.
const PODIUM_ORDER = [1, 0, 2];

function Avatar({ name, size = "" }) {
  return (
    <span
      className={`lb-avatar ${size ? `lb-avatar--${size}` : ""}`}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function YouBadge() {
  return <span className="lb-you">You</span>;
}

function Leaderboard() {
  const { user } = useAuth();
  const { watched } = useWatchProgress();
  const [refreshKey, setRefreshKey] = useState(0);

  // Another tab (another account) ticked something or signed up: refresh.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === null || event.key === USERS_KEY || event.key.startsWith(WATCHED_KEY_PREFIX)) {
        setRefreshKey((value) => value + 1);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const standings = useMemo(
    () => getStandings(user.username, watched),
    // refreshKey re-reads other accounts from storage
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user.username, watched, refreshKey],
  );

  const me = standings.find((entry) => entry.isYou);
  const leader = standings[0];
  const podium = PODIUM_ORDER.map((index) => standings[index]).filter(Boolean);
  const anyoneWatched = leader && leader.count > 0;

  let standingText;
  if (!me.count) {
    standingText = "Tick off your first title to get on the board.";
  } else if (me.rank === 1 && standings.length === 1) {
    standingText = "You're the only one here so far.";
  } else if (me.rank === 1) {
    const second = standings[1];
    const lead = me.count - (second?.count || 0);
    standingText = lead > 0 ? `You're in the lead by ${lead} ${lead === 1 ? "title" : "titles"}.` : "You're in the lead — on the tie-breaker.";
  } else {
    const ahead = standings[me.rank - 2];
    const gap = ahead.count - me.count;
    standingText =
      gap > 0
        ? `${gap} ${gap === 1 ? "title" : "titles"} behind ${ahead.username} (#${ahead.rank}).`
        : `Level with ${ahead.username} on titles — they got there first.`;
  }

  return (
    <Layouts>
      <div className="lb-container">
        <header className="lb-header">
          <span className="app-eyebrow">Leaderboard</span>
          <TextReveal
            text="Who's most ready for Doomsday"
            className="lb-header__title app-display"
          />
          <p className="app-section-lead">
            Everyone with an account, ranked by how many titles they've watched. Ties go to more hours watched, then
            to whoever got there first.
          </p>
        </header>

        {/* ---------- your standing ---------- */}
        <section
          className="lb-me"
          aria-label="Your standing"
        >
          <div className="lb-me__rank">
            <span className="app-label">Your rank</span>
            <span className="lb-me__rank-value app-display">
              #{me.rank}
              <small>/{standings.length}</small>
            </span>
          </div>
          <div className="lb-me__body">
            <p className="lb-me__text">{standingText}</p>
            <div className="app-progress">
              <span
                className="app-progress__fill"
                style={{ width: `${me.percent}%` }}
              />
            </div>
            <div className="lb-me__stats">
              <span>
                <strong>{me.count}</strong>/{TOTAL_TITLES} titles
              </span>
              <span>
                <strong>{formatHours(me.minutes)}</strong> watched
              </span>
              <span>
                <strong>{me.essentials}</strong>/{TOTAL_ESSENTIALS} essentials
              </span>
            </div>
          </div>
          <Link
            to="/syllabus"
            className="app-btn app-btn--primary app-btn--small lb-me__cta"
          >
            <ListTree size={16} />
            Keep watching
          </Link>
        </section>

        {/* ---------- podium ---------- */}
        {anyoneWatched && (
          <section
            className="lb-podium"
            aria-label="Top three"
          >
            {podium.map((entry) => (
              <article
                key={entry.username}
                className={`lb-podium__card lb-podium__card--${entry.rank} ${entry.isYou ? "lb-podium__card--you" : ""}`}
              >
                <span className="lb-podium__medal">
                  {entry.rank === 1 ? <Crown size={22} /> : <Medal size={20} />}
                  <span>#{entry.rank}</span>
                </span>
                <Avatar
                  name={entry.username}
                  size="large"
                />
                <h3 className="lb-podium__name">
                  {entry.username}
                  {entry.isYou && <YouBadge />}
                </h3>
                <p className="lb-podium__score app-display">
                  {entry.count}
                  <small> titles</small>
                </p>
                <p className="lb-podium__meta">
                  {formatHours(entry.minutes)} · {entry.percent}% done
                </p>
              </article>
            ))}
          </section>
        )}

        {/* ---------- full ranking ---------- */}
        <section
          className="lb-table-wrap"
          aria-label="Full ranking"
        >
          <table className="lb-table">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Watcher</th>
                <th scope="col">Watched</th>
                <th
                  scope="col"
                  className="lb-col--hide-sm"
                >
                  Hours
                </th>
                <th
                  scope="col"
                  className="lb-col--hide-sm"
                >
                  Essentials
                </th>
                <th
                  scope="col"
                  className="lb-col--hide-md"
                >
                  Last tick
                </th>
              </tr>
            </thead>
            <tbody>
              {standings.map((entry) => (
                <tr
                  key={entry.username}
                  className={entry.isYou ? "lb-row--you" : ""}
                >
                  <td>
                    <span className={`lb-rank ${entry.count && entry.rank <= 3 ? `lb-rank--${entry.rank}` : ""}`}>
                      {entry.count && entry.rank === 1 ? <Trophy size={14} /> : null}
                      {entry.rank}
                    </span>
                  </td>
                  <td>
                    <span className="lb-user">
                      <Avatar name={entry.username} />
                      <span className="lb-user__name">{entry.username}</span>
                      {entry.isYou && <YouBadge />}
                    </span>
                  </td>
                  <td>
                    <div className="lb-watched">
                      <span className="lb-watched__count">
                        <strong>{entry.count}</strong>/{TOTAL_TITLES}
                      </span>
                      <span className="app-progress lb-watched__bar">
                        <span
                          className="app-progress__fill"
                          style={{ width: `${entry.percent}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className="lb-col--hide-sm">{formatHours(entry.minutes)}</td>
                  <td className="lb-col--hide-sm">
                    {entry.essentials}/{TOTAL_ESSENTIALS}
                  </td>
                  <td className="lb-col--hide-md lb-muted">{formatRelative(entry.lastActive)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <p className="lb-note">
          <Info size={16} />
          <span>
            Accounts and progress are saved in this browser, so the board shows everyone who has signed up on this
            device. Friends join from <strong>Create account</strong> on the sign-in page.
          </span>
        </p>
      </div>
    </Layouts>
  );
}

export default Leaderboard;
