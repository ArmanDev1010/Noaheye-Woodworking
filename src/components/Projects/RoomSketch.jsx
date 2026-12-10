"use client";

import { DX, DY, P, panelsOf } from "@/components/Start/BuildStage";
import { BUILDS } from "@/data/start";

// A room's cabinets as a line drawing (the Projects foot's background; the
// user, 12-10: "cabinet or kitchen or some kind of projects shape. Like
// drawn… some visual soft background"): the Start dialog's builds (data/
// start.js) in the same cabinet projection as its drawing (Start/
// BuildStage), only their lines: boxes, doors and drawers in the job's
// style, pulls, the appliances' few lines, the window, the floor and the
// run's length over it. Each shape is filled with the ground it stands on,
// so what's behind it doesn't show through.
//
// `on` draws it, part by part in the order they're built (CSS .sketch);
// until then it's blank. Strokes and the ground are `currentColor`-free:
// pass `ink` (the lines) and `ground` (the section's color); fade the whole
// thing with the parent's opacity.

const r = (n) => Math.round(n * 100) / 100;
const pts = (list) => list.map(([x, y]) => `${r(x)},${r(y)}`).join(" ");

export default function RoomSketch({ room = "kitchen", style = "shaker", on = false, ink = "#f7f2ea", ground = "#4b3c30", className = "" }) {
  const build = BUILDS[room] ?? BUILDS.kitchen;
  const W = build.width;
  const gola = style === "gola";
  const shaker = style === "shaker";

  // the extent: the boxes, the length over them, some floor
  let minX = -10, maxX = W + 10, minY = 0, maxY = 0, topY = 0;
  for (const p of build.parts) {
    const z = p.wall ? 0 : (p.z ?? p.d);
    const zb = p.wall ? 0 : z - p.d;
    const a = P(p.x, p.y, z);
    const b = P(p.x + p.w, p.y + p.h, zb);
    minX = Math.min(minX, a[0]);
    maxX = Math.max(maxX, b[0]);
    minY = Math.min(minY, b[1]);
    maxY = Math.max(maxY, a[1]);
    topY = Math.max(topY, p.y + p.h);
  }
  const dimY = topY + 10;
  minY = Math.min(minY, -dimY - 8);
  const floorZ = 30;
  maxY = Math.max(maxY, P(0, 0, floorZ)[1]);
  const vb = { x: minX - 14, y: minY - 2, w: maxX - minX + 28, h: maxY - minY + 4 };
  const sw = r(vb.w / 620); // about 1.2px at 750px wide
  const fs = vb.w * 0.022;

  const line = { fill: ground, stroke: ink, strokeWidth: sw, strokeLinejoin: "round", pathLength: 1, className: "sk" };
  const bare = { fill: "none", stroke: ink, strokeWidth: sw, strokeLinecap: "round", pathLength: 1, className: "sk" };

  return (
    <svg viewBox={`${r(vb.x)} ${r(vb.y)} ${r(vb.w)} ${r(vb.h)}`} className={`sketch ${on ? "is-on" : ""} ${className}`} preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      {/* the floor, its boards running back */}
      <g style={{ "--k": 0 }}>
        <line x1={vb.x} y1={0} x2={vb.x + vb.w} y2={0} {...bare} />
        {[10, 20, 30].map((z) => (
          <line key={z} x1={P(-10, 0, z)[0]} y1={P(-10, 0, z)[1]} x2={P(W + 10, 0, z)[0]} y2={P(W + 10, 0, z)[1]} {...bare} strokeOpacity={0.6 - z / 60} />
        ))}
      </g>

      {build.parts.map((p, i) => (
        <g key={i} style={{ "--k": i + 1 }}>
          {p.wall ? <Wall p={p} line={line} bare={bare} /> : <Box p={p} line={line} bare={bare} gola={gola} shaker={shaker} />}
        </g>
      ))}

      {/* how long the run is */}
      <g style={{ "--k": build.parts.length + 1 }}>
        <line x1={0} y1={-dimY} x2={W} y2={-dimY} {...bare} />
        <line x1={0} y1={-dimY - 2.5} x2={0} y2={-dimY + 2.5} {...bare} />
        <line x1={W} y1={-dimY - 2.5} x2={W} y2={-dimY + 2.5} {...bare} />
        <text
          x={W / 2}
          y={-dimY + fs * 0.36}
          textAnchor="middle"
          fontSize={fs}
          fontWeight="600"
          letterSpacing={fs * 0.12}
          fill={ink}
          stroke={ground}
          strokeWidth={fs * 0.7}
          paintOrder="stroke"
          className="sketch-label font-display"
        >
          {feetInches(W)}
        </text>
      </g>
    </svg>
  );
}

// 192 → 16′ 0″
const feetInches = (inches) => `${Math.floor(inches / 12)}′ ${Math.round(inches % 12)}″`;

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
            {shaker && <rect x={pn.x + inset} y={pn.y + inset} width={pn.w - inset * 2} height={pn.h - inset * 2} {...line} />}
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
  if (kind === "washer" || kind === "dryer") {
    const rad = Math.min(w, h - 7) * 0.36;
    return (
      <>
        <line x1={x} y1={y + 6} x2={x + w} y2={y + 6} {...bare} />
        <circle cx={x + w / 2} cy={y + 7 + (h - 7) / 2} r={rad + 1.6} {...line} />
        <circle cx={x + w / 2} cy={y + 7 + (h - 7) / 2} r={rad} {...line} />
      </>
    );
  }
  if (kind === "tv") return <rect x={x + 0.8} y={y + 0.8} width={w - 1.6} height={h - 1.6} {...line} />;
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
