import { useEffect, useState } from "react";
import "./countdown.css";

function getRemaining(target) {
  const difference = new Date(target).getTime() - Date.now();
  if (difference <= 0) {
    return null;
  }

  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference / 3600000) % 24),
    minutes: Math.floor((difference / 60000) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

function pad(value) {
  return String(value).padStart(2, "0");
}

// size: "" | "large" | "compact"
function Countdown({ target, size = "" }) {
  const [remaining, setRemaining] = useState(() => getRemaining(target));

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(getRemaining(target));
    }, 1000);
    return () => clearInterval(timer);
  }, [target]);

  if (!remaining) {
    return (
      <div className={`countdown countdown--done ${size ? `countdown--${size}` : ""}`}>
        <span className="countdown__done">Now playing in theaters</span>
      </div>
    );
  }

  const units = [
    { label: "Days", value: remaining.days },
    { label: "Hours", value: pad(remaining.hours) },
    { label: "Mins", value: pad(remaining.minutes) },
    { label: "Secs", value: pad(remaining.seconds) },
  ];

  return (
    <div
      className={`countdown ${size ? `countdown--${size}` : ""}`}
      role="timer"
      aria-label={`${remaining.days} days, ${remaining.hours} hours and ${remaining.minutes} minutes until release`}
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          className="countdown__unit"
        >
          <span className="countdown__value">{unit.value}</span>
          <span className="countdown__label">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}

export default Countdown;
