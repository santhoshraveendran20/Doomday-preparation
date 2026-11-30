import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "./skeleton.css";

// Grid of card placeholders.
function CardData({ count = 8 }) {
  const cards = Array.from({ length: count });

  return (
    <SkeletonTheme
      baseColor="var(--skeleton-base)"
      highlightColor="var(--skeleton-highlight)"
    >
      <div className="skeleton-grid">
        {cards.map((_, index) => (
          <div
            key={index}
            className="skeleton-grid__card"
          >
            <Skeleton className="skeleton-grid__image" />
            <Skeleton width="70%" />
            <Skeleton width="45%" />
          </div>
        ))}
      </div>
    </SkeletonTheme>
  );
}

export default CardData;
