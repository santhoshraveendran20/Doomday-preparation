import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "./gsapSetup";

// Starting states for each reveal style. Everything animates to its natural state.
const EFFECTS = {
  rise: (distance) => ({ y: distance, autoAlpha: 0 }),
  fade: () => ({ autoAlpha: 0 }),
  scale: () => ({ scale: 0.88, autoAlpha: 0 }),
  left: (distance) => ({ x: -distance, autoAlpha: 0 }),
  right: (distance) => ({ x: distance, autoAlpha: 0 }),
  flip: () => ({ rotateX: -70, transformOrigin: "50% 0%", autoAlpha: 0 }),
  blur: (distance) => ({ y: distance / 2, filter: "blur(14px)", autoAlpha: 0 }),
};

/*
 * Reveals its children (or anything matching `selector`) with a stagger
 * when the wrapper scrolls into view. `deps` re-runs the reveal when the
 * list changes, e.g. after a filter.
 */
function ScrollReveal({
  children,
  as = "div",
  className = "",
  selector = ":scope > *",
  effect = "rise",
  distance = 48,
  stagger = 0.08,
  duration = 0.85,
  start = "top 88%",
  deps = [],
  ...rest
}) {
  const scope = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const targets = scope.current.querySelectorAll(selector);
        if (!targets.length) {
          return;
        }

        const makeFrom = EFFECTS[effect] || EFFECTS.rise;

        gsap.from(targets, {
          ...makeFrom(distance),
          duration,
          stagger,
          ease: "power3.out",
          clearProps: "transform,filter",
          scrollTrigger: {
            trigger: scope.current,
            start,
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  );

  const Tag = as;

  return (
    <Tag
      ref={scope}
      className={className}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default ScrollReveal;
