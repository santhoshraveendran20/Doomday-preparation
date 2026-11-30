import { useId } from "react";
import { doomsday } from "./mockdata";
import { imageUrl } from "./images";
import "./seal-logo.css";

/*
 * The brand mark: a circular seal badge (the "Iconic" Gallery Edition
 * style) with the title set around the rim and Doom's face — cropped from
 * the official poster — in the center. If the poster can't load, the
 * monogram underneath shows through.
 */
function SealLogo({ className = "" }) {
  const uid = useId().replace(/:/g, "");
  const ringId = `seal-ring-${uid}`;
  const clipId = `seal-clip-${uid}`;
  const posterUrl = imageUrl(doomsday.poster, "w342");

  return (
    <svg
      className={`seal-logo ${className}`}
      viewBox="0 0 120 120"
      role="img"
      aria-label="Doomsday Watch Syllabus"
    >
      <defs>
        <path
          id={ringId}
          d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0"
        />
        <clipPath id={clipId}>
          <circle
            cx="60"
            cy="60"
            r="31"
          />
        </clipPath>
      </defs>

      <circle
        className="seal-logo__outer"
        cx="60"
        cy="60"
        r="58"
      />
      <circle
        className="seal-logo__rule"
        cx="60"
        cy="60"
        r="53"
      />
      <circle
        className="seal-logo__rule"
        cx="60"
        cy="60"
        r="35"
      />

      <text className="seal-logo__ring-text">
        <textPath
          href={`#${ringId}`}
          startOffset="0"
          textLength="272"
          lengthAdjust="spacing"
        >
          DOOMSDAY ★ WATCH SYLLABUS ★ MMXXVI ★
        </textPath>
      </text>

      <circle
        className="seal-logo__core"
        cx="60"
        cy="60"
        r="31"
      />
      <text
        className="seal-logo__monogram"
        x="60"
        y="72"
        textAnchor="middle"
      >
        D
      </text>
      {posterUrl && (
        <image
          href={posterUrl}
          x="5"
          y="38"
          width="110"
          height="165"
          preserveAspectRatio="xMidYMin slice"
          clipPath={`url(#${clipId})`}
          className="seal-logo__face"
        />
      )}
      <circle
        className="seal-logo__core-ring"
        cx="60"
        cy="60"
        r="31"
      />
    </svg>
  );
}

export default SealLogo;
