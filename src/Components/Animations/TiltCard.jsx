import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "./gsapSetup";
import "./animations.css";

/*
 * A card that tilts towards the pointer in 3D and moves a light sheen
 * with it. Only on devices with a fine pointer (mouse), never on touch.
 */
function TiltCard({ children, className = "", max = 10, as = "div", ...rest }) {
  const scope = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(`${MOTION_OK} and (pointer: fine)`, () => {
        const card = scope.current;
        const rotateX = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
        const rotateY = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });

        const onMove = (event) => {
          const box = card.getBoundingClientRect();
          const x = (event.clientX - box.left) / box.width;
          const y = (event.clientY - box.top) / box.height;
          rotateY((x - 0.5) * max * 2);
          rotateX((0.5 - y) * max * 2);
          // The sheen position is a runtime value, so it goes in as a CSS variable.
          card.style.setProperty("--tilt-x", `${x * 100}%`);
          card.style.setProperty("--tilt-y", `${y * 100}%`);
        };

        const onLeave = () => {
          rotateX(0);
          rotateY(0);
        };

        gsap.set(card, { transformPerspective: 900 });
        card.addEventListener("pointermove", onMove);
        card.addEventListener("pointerleave", onLeave);

        return () => {
          card.removeEventListener("pointermove", onMove);
          card.removeEventListener("pointerleave", onLeave);
        };
      });

      return () => mm.revert();
    },
    { scope },
  );

  const Tag = as;

  return (
    <Tag
      ref={scope}
      className={`tilt-card ${className}`}
      {...rest}
    >
      {children}
      <span className="tilt-card__sheen" aria-hidden="true" />
    </Tag>
  );
}

export default TiltCard;
