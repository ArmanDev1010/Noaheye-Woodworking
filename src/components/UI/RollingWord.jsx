"use client";

import { useEffect, useRef, useState } from "react";

// A word that rolls to the next one now and then, as the HB Links about
// section's: the new one comes up from below, tipping upright, as the old
// one rolls out at the top (`.roll`, globals.css). It rolls with Reduce
// Motion on too, as HB Links' does (the user, 12-18: on a phone it only
// faded, "make it so it rotates in any case").
// `waitFor`: a selector it must be inside before it starts (the hero's
// words wait for its play: [data-words]); it holds still out of view and in
// a hidden tab. The words are for the eye: give the sentence to readers
// another way (the hero's sr-only title).
export default function RollingWord({ words, every = 2200, waitFor, className = "" }) {
  const ref = useRef(null);
  const [s, setS] = useState({ at: 0, was: null, n: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    let ready = false;
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    io.observe(el);
    const id = setInterval(() => {
      if (!seen || document.hidden) return;
      if (waitFor && !el.closest(waitFor)) return;
      // a beat on the first word once it shows
      if (!ready) {
        ready = true;
        return;
      }
      setS((p) => ({ at: (p.at + 1) % words.length, was: p.at, n: p.n + 1 }));
    }, every);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [every, waitFor, words.length]);

  return (
    <span ref={ref} className={`roll ${className}`}>
      {s.was !== null && (
        <span key={`o${s.n}`} className="roll-out" onAnimationEnd={() => setS((p) => (p.n === s.n ? { ...p, was: null } : p))}>
          {words[s.was]}
        </span>
      )}
      <span key={`i${s.n}`} className={s.n ? "roll-in" : undefined}>
        {words[s.at]}
      </span>
    </span>
  );
}
