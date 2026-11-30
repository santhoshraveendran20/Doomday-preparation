import { useState } from "react";
import Emblem from "./Emblem";
import { imageUrl } from "./images";
import "./poster.css";

// Which image field and TMDB size each variant uses.
const VARIANTS = {
  thumb: { field: "poster", size: "w92" },
  card: { field: "poster", size: "w342" },
  large: { field: "poster", size: "w500" },
  banner: { field: "backdrop", size: "w1280" },
  wide: { field: "backdrop", size: "w780" },
  portrait: { field: "image", size: "h632" },
};

/*
 * Real artwork for a movie or hero (poster, backdrop or actor portrait).
 * If the image is missing or fails to load, a themed panel with the drawn
 * emblem is shown instead, so the layout never breaks offline.
 */
function Poster({ item, size = "card", showTitle = false, label = "" }) {
  const variant = VARIANTS[size] || VARIANTS.card;
  const url = imageUrl(item?.[variant.field], variant.size);
  const [failedUrl, setFailedUrl] = useState(null);
  const palette = item?.palette || ["#E23636", "#F2C14E", "#1A1A1A"];
  const showImage = url && failedUrl !== url;

  // The palette is per-item data, so it is the one runtime value passed inline.
  const paletteVars = {
    "--poster-a": palette[0],
    "--poster-b": palette[1],
    "--poster-c": palette[2],
  };

  return (
    <div
      className={`poster poster--${size}`}
      style={paletteVars}
    >
      {showImage ? (
        <img
          className="poster__image"
          src={url}
          alt={item?.title || item?.name || ""}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <div className="poster__art">
          <span
            className="poster__rays"
            aria-hidden="true"
          />
          <span className="poster__emblem">
            <Emblem
              name={item?.emblem}
              palette={palette}
            />
          </span>
        </div>
      )}

      <span
        className="poster__texture"
        aria-hidden="true"
      />

      {showTitle && (
        <div className="poster__caption">
          {label && <span className="poster__label">{label}</span>}
          <span className="poster__title">{item?.title || item?.name}</span>
        </div>
      )}
    </div>
  );
}

export default Poster;
