import { useRef } from "react";
import { gsap, useGSAP } from "./gsapSetup";
import "./animations.css";

// A thin bar along the top of the page that fills as you scroll.
function ScrollProgress() {
  const bar = useRef(null);

  useGSAP(() => {
    gsap.fromTo(
      bar.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          start: 0,
          end: "max",
          scrub: 0.3,
        },
      },
    );
  });

  return (
    <div
      className="scroll-progress"
      aria-hidden="true"
    >
      <span
        ref={bar}
        className="scroll-progress__bar"
      />
    </div>
  );
}

export default ScrollProgress;
