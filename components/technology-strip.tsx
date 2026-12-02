"use client";

import { useEffect, useRef, useState } from "react";
import { TechnologyIcon } from "./technology-icon";

const technologies = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "PostgreSQL",
  "Supabase",
];

export function TechnologyStrip() {
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      update();
    });
    if (ref.current) observer.observe(ref.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <div className="stack-strip" ref={ref}>
      <div className="container">
        <span className="stack-caption">MY EVERYDAY TOOLKIT</span>
        <button
          type="button"
          className="stack-window"
          aria-label={
            paused
              ? "Resume scrolling technologies"
              : "Pause scrolling technologies"
          }
          aria-describedby="toolkit-labels"
          aria-pressed={paused}
          title={paused ? "Tap to resume" : "Tap to pause"}
          onClick={() => setPaused(!paused)}
        >
          <span className="stack-track" data-paused={paused || !visible}>
            {[0, 1].map((copy) => (
              <span
                className="stack-group"
                key={copy}
                id={copy === 0 ? "toolkit-labels" : undefined}
                aria-hidden={copy === 1 ? true : undefined}
              >
                {technologies.map((name) => (
                  <span className="stack-word" key={name}>
                    <TechnologyIcon name={name} />
                    {name}
                  </span>
                ))}
              </span>
            ))}
          </span>
        </button>
      </div>
    </div>
  );
}
