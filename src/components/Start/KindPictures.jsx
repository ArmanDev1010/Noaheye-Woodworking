"use client";

import { useEffect, useId, useRef, useState } from "react";
import { WOODS, camera, draw, fitOf, footprint } from "@/components/Shop/pieceShapes";
import { CARD, Option } from "@/components/Start/ChoiceCard";

// The Start dialog's second question's pictures (StartDialog's Kind, 12-23:
// a room, or one piece?): what each leads to, put together part by part as
// the piece form builds its piece (Shop/CustomStage), in the same drawing:
// a kitchen's wall of cabinets in white oak on the room questions' sand,
// a nightstand in walnut on the piece form's bark. Played the first time
// they're seen (in the dialog as the question opens; on the page, Home/Contact,
// once a third of them is in view: `waitForView`), and only then: seen
// again (back from a form, the dialog opened again) they're there built,
// and pointing at them plays nothing (12-24, the user: "remove the hover
// animation… lets only have that when we first see it").

export const KIND_MS = 1500;
const DROP = 0.3; // of the play, each part's fall
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

const W = 400;
const H = 250;

function Built({ type, dims, wood, lines, scale, still = false }) {
  const shade = `kp${useId().replace(/[^a-z0-9]/gi, "")}`;
  const [t, setT] = useState(still ? 1 : 0);
  const raf = useRef(0);
  useEffect(() => {
    if (still) return;
    const t0 = performance.now();
    const step = (now) => {
      const k = clamp01((now - t0 - 120) / KIND_MS);
      setT(k);
      raf.current = k < 1 ? requestAnimationFrame(step) : 0;
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [still]);

  const ppi = fitOf(dims, W, H) * scale;
  const cam = camera({ ppi, cx: W / 2, floor: H - 40, mid: dims.H / 2 });
  const rgb = WOODS[wood].rgb;
  const n = draw(type, dims, rgb, cam).length;
  const next = Math.min(0.07, (0.62 - DROP) / Math.max(1, n - 1));
  const fall = (i) => clamp01((t - i * next) / DROP);
  const parts = draw(type, dims, rgb, cam, (i) => (1 - ease(fall(i))) * Math.min(dims.H * 0.3, 14));
  const landed = parts.reduce((m, _, i) => m + fall(i), 0) / parts.length;
  const f = footprint(dims, cam);
  // the wall's foot behind it, and the floor's edge
  const z = -dims.D / 2 - 0.5;
  const [a, b] = [cam.at([-400, 0, z]), cam.at([400, 0, z])];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible" aria-hidden="true">
      <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${b[0]} ${H + 40}L${a[0]} ${H + 40}Z`} fill={lines.floor} />
      <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke={lines.stroke} strokeWidth="1" fill="none" />
      <defs>
        <radialGradient id={shade}>
          <stop offset="0" stopColor="#000" stopOpacity={lines.shadow} />
          <stop offset="0.6" stopColor="#000" stopOpacity={lines.shadow * 0.35} />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={f.cx} cy={f.cy + 3} rx={f.w * 0.6} ry={Math.max(8, f.h * 0.85)} fill={`url(#${shade})`} opacity={landed} />
      {parts.map((part, i) => {
        const o = clamp01(fall(i) / 0.35);
        return o > 0.001 ? (
          <g key={i} opacity={o < 1 ? o : undefined}>
            {part.map((x, k) => (
              <path key={k} d={x.d} fill={x.fill} stroke={x.stroke} strokeWidth="0.6" strokeLinejoin="round" />
            ))}
          </g>
        ) : null;
      })}
    </svg>
  );
}

// a kitchen's wall: a pantry, wall cabinets over drawers and doors
export function RoomPicture({ className = "", still = false }) {
  return (
    <span className={`block ${className}`}>
      <Built still={still} type="kitchen" dims={{ W: 120, D: 24, H: 90 }} wood="oak" scale={0.92} lines={{ floor: "rgb(75 60 48 / 0.07)", stroke: "rgb(75 60 48 / 0.28)", shadow: 0.24 }} />
    </span>
  );
}

// one piece: a nightstand
export function PiecePicture({ className = "", still = false }) {
  return (
    <span className={`block ${className}`}>
      <Built still={still} type="nightstand" dims={{ W: 22, D: 17, H: 25 }} wood="walnut" scale={0.7} lines={{ floor: "rgb(0 0 0 / 0.16)", stroke: "rgb(255 255 255 / 0.3)", shadow: 0.42 }} />
    </span>
  );
}

// the two cards: a room (the room questions), one piece (the piece form)
// where the cards have played already ("dialog", "page"), this visit
const PLAYED = new Set();

export function KindCards({ onRoom, onPiece, className = "", picture = "", waitForView = false, place = "dialog" }) {
  const box = useRef(null);
  const [still] = useState(() => PLAYED.has(place));
  const [seen, setSeen] = useState(!waitForView || still);
  useEffect(() => {
    if (seen || !box.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [seen]);
  useEffect(() => {
    if (seen) PLAYED.add(place);
  }, [seen, place]);
  return (
    <div ref={box} className={className}>
      <button type="button" onClick={onRoom} className={CARD}>
        <span className={`relative block overflow-hidden bg-[#eadcc6] bg-[radial-gradient(85%_75%_at_50%_42%,#f3eadc_0%,#eadcc6_50%,#dfcbad_100%)] ${picture}`}>
          {seen && <RoomPicture still={still} className="pointer-events-none absolute inset-x-3 bottom-0 top-3 700:inset-x-6 700:top-5" />}
        </span>
        <Option title="Cabinets for a room" line="A kitchen, closet, vanity, laundry room or built-ins." />
      </button>
      <button type="button" onClick={onPiece} className={CARD}>
        <span className={`relative block overflow-hidden bg-bark ${picture}`}>
          {seen && <PiecePicture still={still} className="pointer-events-none absolute inset-x-3 bottom-0 top-3 700:inset-x-6 700:top-5" />}
        </span>
        <Option title="One piece of furniture" line="A nightstand, desk, bench or anything else." />
      </button>
    </div>
  );
}
