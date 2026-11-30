import { useState } from "react";
import { actorPhoto } from "./images";
import "./actor-avatar.css";

function initialsOf(name) {
  const parts = name.replace(/[^A-Za-z' ]/g, "").split(" ").filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// Round actor photo; falls back to initials if there's no photo or it fails.
// size: "" (42px) | "small" (28px) | "large" (64px)
function ActorAvatar({ name, size = "" }) {
  const url = actorPhoto(name, "w185");
  const [failedUrl, setFailedUrl] = useState(null);
  const showImage = url && failedUrl !== url;

  return (
    <span
      className={`actor-avatar ${size ? `actor-avatar--${size}` : ""}`}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          className="actor-avatar__image"
          src={url}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <span className="actor-avatar__initials">{initialsOf(name)}</span>
      )}
    </span>
  );
}

export default ActorAvatar;
