import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "./gsapSetup";
import "./animations.css";

/*
 * Splits a heading into letters that rise into place one after another.
 * Screen readers get the whole text from aria-label; the letter spans are
 * hidden from them so the heading isn't read out letter by letter.
 */
function TextReveal({
  text,
  as = "h1",
  className = "",
  trigger = "load",
  delay = 0,
  stagger = 0.03,
}) {
  const scope = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const letters = scope.current.querySelectorAll(".text-reveal__char");
        const settings = {
          yPercent: 115,
          rotate: 6,
          autoAlpha: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger,
          delay,
        };

        if (trigger === "scroll") {
          settings.scrollTrigger = {
            trigger: scope.current,
            start: "top 85%",
            once: true,
          };
        }

        gsap.from(letters, settings);
      });

      return () => mm.revert();
    },
    { scope, dependencies: [text], revertOnUpdate: true },
  );

  const Tag = as;
  const words = text.split(" ");

  return (
    <Tag
      ref={scope}
      className={`text-reveal ${className}`}
      aria-label={text}
    >
      {words.map((word, wordIndex) => (
        <span
          key={`${word}-${wordIndex}`}
          className="text-reveal__word"
          aria-hidden="true"
        >
          {word.split("").map((letter, letterIndex) => (
            <span
              key={`${letter}-${letterIndex}`}
              className="text-reveal__char"
            >
              {letter}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

export default TextReveal;
