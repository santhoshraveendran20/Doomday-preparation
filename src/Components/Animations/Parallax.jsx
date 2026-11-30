import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "./gsapSetup";

/*
 * Moves its content at a different speed from the page while it crosses
 * the viewport. `speed` is the total travel in pixels (negative = upward).
 */
function Parallax({ children, speed = -80, className = "", as = "div" }) {
  const scope = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          scope.current,
          { y: -speed / 2 },
          {
            y: speed / 2,
            ease: "none",
            scrollTrigger: {
              trigger: scope.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope },
  );

  const Tag = as;

  return (
    <Tag
      ref={scope}
      className={className}
    >
      {children}
    </Tag>
  );
}

export default Parallax;
