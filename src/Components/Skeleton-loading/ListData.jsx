import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "./skeleton.css";

// Stacked row placeholders for lists and trees.
function ListData({ rows = 8 }) {
  const items = Array.from({ length: rows });

  return (
    <SkeletonTheme
      baseColor="var(--skeleton-base)"
      highlightColor="var(--skeleton-highlight)"
    >
      <div className="skeleton-list">
        {items.map((_, index) => (
          <div
            key={index}
            className="skeleton-list__row"
          >
            <Skeleton
              circle
              width={22}
              height={22}
            />
            <Skeleton
              width={44}
              height={44}
            />
            <div className="skeleton-list__text">
              <Skeleton width="55%" />
              <Skeleton width="30%" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonTheme>
  );
}

export default ListData;
