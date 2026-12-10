"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { sketchOf } from "@/components/Projects/sketchScene";

// The Projects foot's background (12-10; the user: "the full picture is the
// background", then "bigger and cooler… interesting"): a room drawn in lines
// in true perspective, worked out for the box it fills (Projects/
// sketchScene), so its lines stay 1px on any screen and it's framed for the
// shape it's given: the run going back to a vanishing point behind the
// words, the near end and an island large on the right. The job's room (a
// kitchen, a closet, a vanity) and door style.
//
// `on` draws it: the construction lines first, then the room from the far
// end to the near one (CSS .sketch); until then it's blank. Pass `ink` (the
// lines) and `ground` (the section's color: the shapes are filled with it so
// what's behind them doesn't show); fade the whole with the parent's
// opacity.

export default function RoomSketch({ room = "kitchen", style = "shaker", on = false, ink = "#f7f2ea", ground = "#4b3c30", className = "" }) {
  const svg = useRef(null);
  const [size, setSize] = useState(null);

  useEffect(() => {
    const el = svg.current;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const w = Math.round(width);
      const h = Math.round(height);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const paths = useMemo(() => (size ? sketchOf({ w: size.w, h: size.h, room, style }) : []), [size, room, style]);

  return (
    <svg
      ref={svg}
      viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
      className={`sketch ${on ? "is-on" : ""} ${className}`}
      fill="none"
      stroke={ink}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {paths.map((p, i) => (
        <path
          key={i}
          d={p.d}
          pathLength={1}
          className="sk"
          fill={p.fill ? ground : "none"}
          strokeWidth={p.sw}
          strokeOpacity={p.o < 1 ? p.o : undefined}
          style={{ "--k": p.k }}
        />
      ))}
    </svg>
  );
}
