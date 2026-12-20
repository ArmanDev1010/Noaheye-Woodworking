"use client";

import { useEffect, useMemo, useRef } from "react";

// A photo's cabinets as lines, laid exactly over the photo (the homepage's
// rooms, Home/Rooms, and each room page's hero, Services/ServiceHero): the
// svg takes the size and place the photo is drawn at (object-fit: cover
// round its object-position, read from the image itself so a phone's crop is
// followed too), its strokes a steady `stroke` px whatever the photo's
// scale. Each line's turn (--i, 0 to 1) is how far across the photo its
// middle is, so the pen goes left to right. `photo` {w, h}: the space the
// lines are in (data/homeRooms.js: the photo's own pixels at that size; a
// larger copy of the same photo works the same, its shape being the same).
// It goes inside the photo's box, after the <img>.
export default function PhotoLines({ photo, lines, stroke = 1.15, className = "room-lines" }) {
  const svg = useRef(null);
  const paths = useMemo(() => {
    const mids = lines.map((l) => (l[0] + l[2]) / 2);
    const lo = Math.min(...mids);
    const span = Math.max(1, Math.max(...mids) - lo);
    return lines.map((l, k) => ({ d: `M${l[0]} ${l[1]}L${l[2]} ${l[3]}`, i: ((mids[k] - lo) / span).toFixed(3) }));
  }, [lines]);

  useEffect(() => {
    const el = svg.current;
    const box = el?.parentElement;
    const img = box?.querySelector("img");
    if (!el || !box || !img) return;
    const fit = () => {
      const W = box.clientWidth;
      const H = box.clientHeight;
      if (!W || !H) return;
      const [fx, fy] = getComputedStyle(img)
        .objectPosition.split(" ")
        .map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
      const s = Math.max(W / photo.w, H / photo.h);
      const dw = photo.w * s;
      const dh = photo.h * s;
      el.style.left = `${((W - dw) * (fx ?? 0.5)).toFixed(1)}px`;
      el.style.top = `${((H - dh) * (fy ?? 0.5)).toFixed(1)}px`;
      el.style.width = `${dw.toFixed(1)}px`;
      el.style.height = `${dh.toFixed(1)}px`;
      el.style.setProperty("--sw", (stroke / s).toFixed(3));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [photo, stroke]);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      viewBox={`0 0 ${photo.w} ${photo.h}`}
      preserveAspectRatio="none"
      className={`${className} absolute left-0 top-0 h-full w-full overflow-visible`}
      fill="none"
    >
      {paths.map((p, k) => (
        <path key={k} d={p.d} pathLength="1" style={{ "--i": p.i }} />
      ))}
    </svg>
  );
}
