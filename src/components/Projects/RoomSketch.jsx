"use client";

import { useEffect, useRef } from "react";
import { DX, DY, P, panelsOf } from "@/components/Start/BuildStage";

// The Projects foot's background (12-10; the user: a drawing that covers
// the whole section, "even behind those content you can see the lines…
// the full picture is the background", no measurement): a long wall of
// cabinets as lines only, in the Start dialog's cabinet projection (Start/
// BuildStage), the job's door style; a kitchen, a wardrobe wall for a
// closet, a bath wall for a vanity. It covers its box (cut at the top or the
// sides, never short), its lines the same width on any screen (`--sw`, set
// from the drawn size). Each shape is filled with the ground it stands on,
// so what's behind it doesn't show through.
//
// `on` draws it, part by part in the order they're built (CSS .sketch);
// until then it's blank. Pass `ink` (the lines) and `ground` (the section's
// color); fade the whole of it with the parent's opacity.

// cabinets in inches, as data/start.js's builds: x along the wall, y up,
// w, h, d; drawn back to front in the order listed
const base = (x, w, front, more = {}) => ({ x, y: 0, w, h: 34.5, d: 24, front, kick: true, ...more });
const upper = (x, w, front, more = {}) => ({ x, y: 54, w, h: 30, d: 12, front, ...more });
const tall = (x, w, front, more = {}) => ({ x, y: 0, w, h: 90, d: 24, front, kick: true, ...more });
const top = (x, w, y, d, more = {}) => ({ x: x - 0.75, y, w: w + 1.5, h: 1.5, d: d + 1, counter: true, ...more });

const RUNS = {
  kitchen: {
    width: 480,
    parts: [
      { wall: "window", x: 110, w: 26, y: 50, h: 34 },
      { wall: "window", x: 381, w: 48, y: 46, h: 38 },
      // a pantry, the fridge, an oven tower
      tall(0, 24, "tall2", { hinge: "left" }),
      { x: 24, y: 0, w: 36, h: 70, d: 27, fill: "steel", front: "fridge" },
      { x: 24, y: 72, w: 36, h: 18, d: 24, front: "doors" },
      tall(60, 30, "tall2"),
      // the sink under the window, the range under its hood
      upper(90, 18, "door", { hinge: "left" }),
      upper(138, 24, "glass"),
      { x: 162, y: 62, w: 30, h: 18, d: 20, fill: "steel", front: "hood" },
      { x: 170, y: 80, w: 14, h: 14, d: 10, fill: "steel", front: "plain" },
      upper(192, 30, "doors"),
      upper(222, 30, "doors"),
      upper(252, 24, "door"),
      base(90, 18, "drawers3"),
      base(108, 30, "doors"),
      base(138, 24, "dw"),
      { x: 162, y: 0, w: 30, h: 36, d: 26, fill: "steel", front: "range" },
      base(192, 30, "drawers3"),
      base(222, 30, "drawers3"),
      base(252, 24, "door"),
      top(90, 72, 34.5, 24.75, { sink: { x: 112, w: 22 } }),
      top(192, 84, 34.5, 24.75),
      // two talls, then a second run with its own sink and window
      tall(276, 24, "tall2", { hinge: "left" }),
      tall(300, 24, "tall2"),
      upper(324, 30, "shelves2"),
      upper(354, 24, "door", { hinge: "left" }),
      upper(432, 24, "door"),
      upper(456, 24, "door"),
      base(324, 24, "drawers3"),
      base(348, 18, "door", { hinge: "left" }),
      base(366, 24, "dw"),
      base(390, 30, "doors"),
      base(420, 24, "drawers3"),
      base(444, 36, "doors"),
      top(324, 156, 34.5, 24.75, { sink: { x: 394, w: 22 } }),
    ],
  },
  closet: {
    width: 432,
    parts: [
      tall(0, 30, "tall2", { hinge: "left" }),
      { x: 30, y: 0, w: 36, h: 40, d: 24, front: "drawers4", kick: true },
      { x: 30, y: 40, w: 36, h: 50, d: 24, front: "hang" },
      tall(66, 30, "shelves6"),
      { x: 96, y: 0, w: 36, h: 90, d: 24, front: "hang", kick: true },
      tall(132, 30, "tall2"),
      tall(162, 30, "tall2", { hinge: "left" }),
      { x: 192, y: 0, w: 48, h: 40, d: 24, front: "drawers4", kick: true },
      { x: 192, y: 40, w: 48, h: 50, d: 24, front: "shelves3" },
      tall(240, 30, "tall2"),
      tall(270, 30, "shelves6"),
      { x: 300, y: 0, w: 36, h: 90, d: 24, front: "hang", kick: true },
      { x: 336, y: 0, w: 36, h: 40, d: 24, front: "drawers4", kick: true },
      { x: 336, y: 40, w: 36, h: 50, d: 24, front: "hang" },
      tall(372, 30, "tall2", { hinge: "left" }),
      tall(402, 30, "tall2"),
    ],
  },
  vanity: {
    width: 372,
    parts: [
      { wall: "mirror", x: 26, w: 44, y: 44, h: 32 },
      { wall: "mirror", x: 134, w: 44, y: 44, h: 32 },
      { wall: "mirror", x: 246, w: 52, y: 40, h: 34 },
      { x: 0, y: 0, w: 18, h: 84, d: 14, front: "tall2", kick: true },
      { x: 18, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
      { x: 36, y: 12, w: 24, h: 21, d: 21, front: "drawer1" },
      { x: 60, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
      top(18, 60, 33, 21.25, { sink: { x: 36, w: 24 } }),
      { x: 78, y: 0, w: 30, h: 84, d: 14, front: "shelves6", kick: true },
      { x: 108, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
      { x: 126, y: 12, w: 24, h: 21, d: 21, front: "drawer1" },
      { x: 150, y: 12, w: 18, h: 21, d: 21, front: "drawers2" },
      top(108, 60, 33, 21.25, { sink: { x: 126, w: 24 } }),
      { x: 168, y: 0, w: 18, h: 84, d: 14, front: "tall2", kick: true },
      { x: 186, y: 0, w: 18, h: 84, d: 14, front: "tall2", kick: true },
      { x: 204, y: 0, w: 18, h: 30, d: 21, front: "drawers3", kick: true },
      { x: 222, y: 24, w: 36, h: 6, d: 21, front: "drawer1" },
      { x: 258, y: 24, w: 36, h: 6, d: 21, front: "drawer1" },
      { x: 294, y: 0, w: 18, h: 30, d: 21, front: "drawers3", kick: true },
      top(204, 108, 30, 21.25),
      { x: 312, y: 0, w: 30, h: 84, d: 14, front: "shelves6", kick: true },
      { x: 342, y: 0, w: 30, h: 84, d: 14, front: "tall2", kick: true },
    ],
  },
};

const r = (n) => Math.round(n * 100) / 100;
const pts = (list) => list.map(([x, y]) => `${r(x)},${r(y)}`).join(" ");

export default function RoomSketch({ room = "kitchen", style = "shaker", on = false, ink = "#f7f2ea", ground = "#4b3c30", className = "" }) {
  const run = RUNS[room] ?? RUNS.kitchen;
  const W = run.width;
  const gola = style === "gola";
  const shaker = style === "shaker";
  const svg = useRef(null);

  // the extent: the boxes and some floor in front
  let minX = -10, maxX = W + 10, minY = 0;
  for (const p of run.parts) {
    const z = p.wall ? 0 : (p.z ?? p.d);
    const zb = p.wall ? 0 : z - p.d;
    minX = Math.min(minX, P(p.x, p.y, z)[0]);
    maxX = Math.max(maxX, P(p.x + p.w, p.y + p.h, zb)[0]);
    minY = Math.min(minY, P(p.x + p.w, p.y + p.h, zb)[1]);
  }
  const floorZ = 30;
  const maxY = P(0, 0, floorZ)[1];
  const vb = { x: minX - 6, y: minY - 6, w: maxX - minX + 12, h: maxY - minY + 6 };

  // lines about 1.1px wide however large it's drawn
  useEffect(() => {
    const el = svg.current;
    const size = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.max(width / vb.w, height / vb.h);
      el.style.setProperty("--sw", (1.1 / scale).toFixed(4));
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    return () => ro.disconnect();
  }, [vb.w, vb.h]);

  const line = { fill: ground, stroke: ink, strokeLinejoin: "round", pathLength: 1, className: "sk" };
  const bare = { fill: "none", stroke: ink, strokeLinecap: "round", pathLength: 1, className: "sk" };

  return (
    <svg
      ref={svg}
      viewBox={`${r(vb.x)} ${r(vb.y)} ${r(vb.w)} ${r(vb.h)}`}
      className={`sketch ${on ? "is-on" : ""} ${className}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {/* the floor, its boards running back */}
      <g style={{ "--k": 0 }}>
        <line x1={vb.x} y1={0} x2={vb.x + vb.w} y2={0} {...bare} />
        {[10, 20, 30].map((z) => (
          <line key={z} x1={P(vb.x, 0, z)[0]} y1={P(vb.x, 0, z)[1]} x2={P(vb.x + vb.w + 20, 0, z)[0]} y2={P(vb.x + vb.w + 20, 0, z)[1]} {...bare} strokeOpacity={0.6 - z / 60} />
        ))}
      </g>

      {run.parts.map((p, i) => (
        <g key={i} style={{ "--k": Math.round(i * 0.6) + 1 }}>
          {p.wall ? <Wall p={p} line={line} bare={bare} /> : <Box p={p} line={line} bare={bare} gola={gola} shaker={shaker} />}
        </g>
      ))}
    </svg>
  );
}

function Wall({ p, line, bare }) {
  const { x, w, h } = p;
  const y = -p.y - h;
  if (p.wall === "window") {
    return (
      <>
        <rect x={x - 1.5} y={y - 1.5} width={w + 3} height={h + 3} {...line} />
        <rect x={x} y={y} width={w} height={h} {...line} />
        <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} {...bare} />
        <line x1={x} y1={y + h * 0.45} x2={x + w} y2={y + h * 0.45} {...bare} />
        <rect x={x - 3} y={y + h + 1.5} width={w + 6} height={1.6} {...line} />
      </>
    );
  }
  return <rect x={x} y={y} width={w} height={h} rx={3} {...line} />;
}

function Box({ p, line, bare, gola, shaker }) {
  const z = p.z ?? p.d;
  const zb = z - p.d;
  const { x, y, w, h } = p;
  const [fx, fy] = P(x, y + h, z);
  const top = [P(x, y + h, z), P(x + w, y + h, z), P(x + w, y + h, zb), P(x, y + h, zb)];
  const side = [P(x + w, y, z), P(x + w, y + h, z), P(x + w, y + h, zb), P(x + w, y, zb)];
  if (w < 1) return null;
  return (
    <>
      <polygon points={pts(side)} {...line} />
      <polygon points={pts(top)} {...line} />
      {p.sink && <Sink p={p} z={z} zb={zb} line={line} />}
      {p.front === "range" && <Burners p={p} z={z} zb={zb} bare={bare} />}
      <rect x={fx} y={fy} width={w} height={h} {...line} />
      {p.fill ? (
        <Appliance kind={p.front} x={fx} y={fy} w={w} h={h} line={line} bare={bare} />
      ) : p.counter || p.leg ? null : (
        <Front p={p} x={fx} y={fy} line={line} bare={bare} gola={gola} shaker={shaker} />
      )}
    </>
  );
}

function Front({ p, x, y, line, bare, gola, shaker }) {
  const kick = p.kick ? 4 : 0;
  const face = { x, y, w: p.w, h: p.h - kick };
  const upper = p.y >= 40;
  const open = ["shelves2", "shelves3", "shelves6", "books", "hang"].includes(p.front);
  if (open) {
    const t = 0.75;
    const ix = face.x + t, iy = face.y + t, iw = face.w - t * 2, ih = face.h - t * 2;
    const count = { shelves2: 2, shelves3: 3, shelves6: 6, books: 4, hang: 0 }[p.front] ?? 2;
    const back = Math.min(p.d * DX, iw * 0.5);
    const rise = p.d * DY;
    return (
      <>
        {kick > 0 && <line x1={x} y1={y + p.h - kick} x2={x + p.w} y2={y + p.h - kick} {...bare} />}
        <rect x={ix} y={iy} width={iw} height={ih} {...line} />
        <polyline points={pts([[ix, iy + ih], [ix + back, iy + ih - rise], [ix + back, iy]])} {...bare} />
        {Array.from({ length: count - 1 }, (_, k) => iy + (ih * (k + 1)) / count).map((sy) => (
          <line key={sy} x1={ix} y1={sy} x2={ix + iw} y2={sy} {...bare} />
        ))}
        {p.front === "hang" && <line x1={ix + back * 0.5} y1={iy + 3 - rise * 0.5} x2={ix + iw} y2={iy + 3 - rise * 0.5} {...bare} />}
      </>
    );
  }
  return (
    <>
      {kick > 0 && <line x1={x} y1={y + p.h - kick} x2={x + p.w} y2={y + p.h - kick} {...bare} />}
      {panelsOf(p, face).map((pn, k) => {
        const inset = Math.min(2.4, pn.w * 0.17, pn.h * 0.2);
        const glass = Math.max(inset, 2);
        const channel = gola ? (upper ? pn.y + pn.h - 1.3 : pn.y + 1.3) : null;
        return (
          <g key={k}>
            <rect x={pn.x} y={pn.y} width={pn.w} height={pn.h} {...line} />
            {shaker && pn.h > 8 && <rect x={pn.x + inset} y={pn.y + inset} width={pn.w - inset * 2} height={pn.h - inset * 2} {...line} />}
            {pn.glass && <rect x={pn.x + glass} y={pn.y + glass} width={pn.w - glass * 2} height={pn.h - glass * 2} {...line} />}
            {channel !== null && <line x1={pn.x} y1={channel} x2={pn.x + pn.w} y2={channel} {...bare} />}
            {!gola && pn.pull && (pn.pull.o === "h" ? (
              <line x1={pn.pull.x} y1={pn.pull.y} x2={pn.pull.x + pn.pull.len} y2={pn.pull.y} {...bare} />
            ) : (
              <line x1={pn.pull.x} y1={pn.pull.y} x2={pn.pull.x} y2={pn.pull.y + pn.pull.len} {...bare} />
            ))}
          </g>
        );
      })}
    </>
  );
}

function Appliance({ kind, x, y, w, h, line, bare }) {
  if (kind === "fridge") {
    const split = h * 0.62;
    return (
      <>
        <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + split} {...bare} />
        <line x1={x} y1={y + split} x2={x + w} y2={y + split} {...bare} />
        <line x1={x + w / 2 - 1.8} y1={y + split - 22} x2={x + w / 2 - 1.8} y2={y + split - 4} {...bare} />
        <line x1={x + w / 2 + 1.8} y1={y + split - 22} x2={x + w / 2 + 1.8} y2={y + split - 4} {...bare} />
        <line x1={x + w * 0.3} y1={y + split + 3} x2={x + w * 0.7} y2={y + split + 3} {...bare} />
      </>
    );
  }
  if (kind === "range") {
    return (
      <>
        <line x1={x} y1={y + 4.5} x2={x + w} y2={y + 4.5} {...bare} />
        <line x1={x + 2} y1={y + 7} x2={x + w - 2} y2={y + 7} {...bare} />
        <rect x={x + 3.5} y={y + 10} width={w - 7} height={h - 19} rx={1} {...line} />
      </>
    );
  }
  if (kind === "hood") return <line x1={x} y1={y + h - 2.5} x2={x + w} y2={y + h - 2.5} {...bare} />;
  return null;
}

function Sink({ p, z, zb, line }) {
  const s = p.sink;
  const yTop = p.y + p.h;
  return <polygon points={pts([P(s.x, yTop, z - 3), P(s.x + s.w, yTop, z - 3), P(s.x + s.w, yTop, zb + 5), P(s.x, yTop, zb + 5)])} {...line} />;
}

function Burners({ p, z, zb, bare }) {
  const yTop = p.y + p.h;
  const spots = [
    [p.x + p.w * 0.28, z - p.d * 0.3],
    [p.x + p.w * 0.72, z - p.d * 0.3],
    [p.x + p.w * 0.28, zb + p.d * 0.32],
    [p.x + p.w * 0.72, zb + p.d * 0.32],
  ];
  return spots.map(([bx, bz], k) => {
    const [cx, cy] = P(bx, yTop, bz);
    return <ellipse key={k} cx={cx} cy={cy} rx={3.6} ry={1.8} {...bare} />;
  });
}
