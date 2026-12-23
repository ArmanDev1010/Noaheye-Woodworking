// A piece as a shop drawing (12-22): its front and its side at one scale,
// with the size picked dimensioned (an architect's slashes at the ends, the
// figure along the line), the doors and drawers as the style makes them:
// flat with a bar pull, a Shaker frame, or a channel instead of a pull. The
// sheet is the size of the piece's largest size, so a smaller one is seen
// to be smaller. The figures are HTML laid over the drawing, so they keep
// their size on any screen. Inches; y up from the floor. `model` is one of
// lib/shop/fields DRAWINGS (a piece he adds may be drawn as a plain box).
//
// 12-23 (the shop as a store): the bookcase, the sideboard and the bar
// cabinet, the desk with a pedestal at each end, and each piece's own way of
// opening (MODEL_STYLE: knobs, a push, black channels, glass doors) unless a
// door style is picked. `bare`: the front alone, no figures, standing in
// for a photo until the piece has one (Shop/PieceSketch).

const PAD = { l: 13, r: 5, t: 9, b: 15 };
const BARE = { l: 4, r: 4, t: 4, b: 3 };
const GAP = 20; // between the front and the side

// how each piece's doors and drawers open when no door style is picked
export const MODEL_STYLE = { nightstand: "knob", dresser: "knob", desk: "knob", bookcase: "push", vanity: "gola", console: "push", sideboard: "push", bar: "slab" };

// what the front shows: boxes, fronts (doors and drawers), legs, a top, a
// plinth; and the side's outline
function partsOf(model, { w, d, h }) {
  const P = { boxes: [], fronts: [], legs: [], top: null, plinth: null, side: [], hang: null };
  const legsAt = (x0, x1, H) => {
    P.legs.push({ x: x0 + 1.25, y: 0, w: 1.5, h: H }, { x: x1 - 2.75, y: 0, w: 1.5, h: H });
  };
  const drawers = (x, y, cw, ch, shares) => {
    let top = y + ch;
    shares.forEach((k) => {
      const fh = ch * k;
      P.fronts.push({ x, y: top - fh, w: cw, h: fh, kind: "drawer" });
      top -= fh;
    });
  };
  if (model === "nightstand" || model === "dresser") {
    const L = 6;
    legsAt(0, w, L);
    P.boxes.push({ x: 0, y: L, w, h: h - L });
    const cols = model === "dresser" ? (w >= 60 ? 3 : 2) : 1;
    const cw = w / cols;
    for (let i = 0; i < cols; i++) drawers(i * cw, L, cw, h - L, model === "dresser" ? [0.24, 0.36, 0.4] : [0.5, 0.5]);
    P.side = [
      { x: 1.25, y: 0, w: 1.5, h: L, leg: true },
      { x: d - 2.75, y: 0, w: 1.5, h: L, leg: true },
      { x: 0, y: L, w: d, h: h - L },
    ];
  } else if (model === "desk") {
    // a middle drawer under the top between two pedestals of three (one at 48 in)
    const T = 1.25;
    const under = h - T;
    const ped = Math.min(17, w * 0.28);
    const mid = 4.75;
    const two = w >= 56;
    P.top = { x: 0, y: under, w, h: T };
    P.boxes.push({ x: w - ped, y: 0, w: ped, h: under });
    drawers(w - ped, 0, ped, under, [0.24, 0.32, 0.44]);
    if (two) {
      P.boxes.push({ x: 0, y: 0, w: ped, h: under });
      drawers(0, 0, ped, under, [0.24, 0.32, 0.44]);
    } else P.boxes.push({ x: 0, y: 0, w: T, h: under });
    const x0 = two ? ped : T;
    P.boxes.push({ x: x0, y: under - mid, w: w - ped - x0, h: mid });
    P.fronts.push({ x: x0, y: under - mid, w: w - ped - x0, h: mid, kind: "drawer" });
    P.side = [
      { x: 0, y: under, w: d, h: T },
      { x: 0, y: 0, w: d - 1.5, h: under },
    ];
  } else if (model === "bookcase") {
    // open shelves over a cabinet of doors, on a plinth set back
    const K = 3;
    const low = Math.min(30, h * 0.36);
    const T = 1;
    P.plinth = { x: 0.5, y: 0, w: w - 1, h: K };
    P.boxes.push({ x: 0, y: K, w, h: h - K });
    const pairs = w >= 44 ? 2 : 1;
    const bw = w / pairs;
    for (let i = 0; i < pairs; i++) {
      P.fronts.push({ x: i * bw, y: K, w: bw / 2, h: low - K, kind: "door", pull: "r" }, { x: i * bw + bw / 2, y: K, w: bw / 2, h: low - K, kind: "door", pull: "l" });
    }
    // the shelves: the cabinet's top, four between, and a divider at 44 in and over
    const inner = h - T - low;
    P.shelves = [low];
    for (let k = 1; k <= 4; k++) P.shelves.push(low + (inner * k) / 5);
    if (pairs > 1) P.divider = { x: w / 2, y0: low, y1: h - T };
    P.side = [
      { x: 0, y: 0, w: d - 3, h: K, leg: true },
      { x: 0, y: K, w: d, h: h - K },
    ];
  } else if (model === "sideboard") {
    // doors set flush in a frame, in pairs; a thin top with a ledge at its back; a toe kick
    const K = 4;
    const T = 1;
    const F = 1.5;
    const top = h - 1; // the top's face; the ledge stands 1 in over it, to the height
    P.plinth = { x: 2, y: 0, w: w - 4, h: K };
    P.boxes.push({ x: 0, y: K, w, h: top - K - T });
    const bays = w >= 66 ? 3 : 2;
    const inner = (w - F * (bays + 1)) / bays;
    for (let i = 0; i < bays; i++) {
      const x = F + i * (inner + F);
      P.fronts.push({ x, y: K + F, w: inner / 2, h: top - K - T - F * 2, kind: "door", pull: "r", inset: true }, { x: x + inner / 2, y: K + F, w: inner / 2, h: top - K - T - F * 2, kind: "door", pull: "l", inset: true });
    }
    P.top = { x: -0.5, y: top - T, w: w + 1, h: T };
    P.ledge = { x: 0, y: top, w, h: 1 };
    P.side = [
      { x: 0, y: 0, w: d - 3, h: K, leg: true },
      { x: 0, y: K, w: d - 0.5, h: top - K - T },
      { x: -0.5, y: top - T, w: d + 0.5, h: T },
      { x: d - 0.75, y: top, w: 0.75, h: 1 },
    ];
  } else if (model === "bar") {
    // two glass doors over two drawers, on a plinth set back
    const K = 3;
    const dr = 8;
    P.plinth = { x: 0.5, y: 0, w: w - 1, h: K };
    P.boxes.push({ x: 0, y: K, w, h: h - K });
    drawers(0, K, w, dr * 2, [0.5, 0.5]);
    P.fronts.push(
      { x: 0, y: K + dr * 2, w: w / 2, h: h - K - dr * 2, kind: "glass", pull: "r" },
      { x: w / 2, y: K + dr * 2, w: w / 2, h: h - K - dr * 2, kind: "glass", pull: "l" },
    );
    P.side = [
      { x: 0, y: 0, w: d - 3, h: K, leg: true },
      { x: 0, y: K, w: d, h: h - K },
    ];
  } else if (model === "vanity") {
    const v = 13;
    const T = 1.25;
    P.hang = v;
    P.boxes.push({ x: 0, y: v, w, h });
    const bays = w >= 60 ? 2 : 1;
    const bw = w / bays;
    for (let i = 0; i < bays; i++) drawers(i * bw, v, bw, h, [0.5, 0.5]);
    P.top = { x: -0.25, y: v + h, w: w + 0.5, h: T, shown: true };
    P.side = [
      { x: 0, y: v + h, w: d + 1, h: T, shown: true },
      { x: 0, y: v, w: d, h },
    ];
  } else if (model === "console") {
    // the media console: on a plinth set back 3 in, doors in pairs
    const K = 4;
    P.plinth = { x: 0.5, y: 0, w: w - 1, h: K };
    P.boxes.push({ x: 0, y: K, w, h: h - K });
    const bays = w >= 84 ? 3 : 2;
    const bw = w / bays;
    for (let i = 0; i < bays; i++) {
      P.fronts.push({ x: i * bw, y: K, w: bw / 2, h: h - K, kind: "door", pull: "r" }, { x: i * bw + bw / 2, y: K, w: bw / 2, h: h - K, kind: "door", pull: "l" });
    }
    P.side = [
      { x: 0, y: 0, w: d - 3, h: K, leg: true },
      { x: 0, y: K, w: d, h: h - K },
    ];
  } else {
    // a piece he added, drawn plainly: its outline and its sizes
    P.boxes.push({ x: 0, y: 0, w, h });
    P.side = [{ x: 0, y: 0, w: d, h }];
  }
  return P;
}

// a front in its style, as lines (in drawing units, y down)
function frontLines(f, style, Y) {
  const g = f.inset ? 0.3 : 0.15;
  const x0 = f.x + g;
  const x1 = f.x + f.w - g;
  const yb = f.y + g;
  const yt = f.y + f.h - g;
  const out = [{ r: [x0, Y(yt), x1 - x0, yt - yb] }];
  if (f.kind === "glass") {
    // a thin black frame round the glass, its shelves seen through it
    const m = 1.1;
    out.push({ glass: [x0 + m, Y(yt - m), x1 - x0 - m * 2, yt - yb - m * 2] });
    const n = 4;
    for (let k = 1; k < n; k++) {
      const y = yb + m + ((yt - yb - m * 2) * k) / n;
      out.push({ line: [x0 + m, Y(y), x1 - m, Y(y)] });
    }
    return out;
  }
  if (style === "push") return out;
  if (style === "knob") {
    const r = Math.min(0.75, f.w * 0.05);
    const cy = f.kind === "drawer" ? (f.h > 9 ? yt - Math.min(3.2, f.h * 0.3) : (yb + yt) / 2) : yt - Math.min(5, f.h * 0.2);
    const cx = f.kind === "drawer" ? (x0 + x1) / 2 : f.pull === "l" ? x0 + 1.8 : x1 - 1.8;
    out.push({ knob: [cx, Y(cy), r] });
    return out;
  }
  if (style === "shaker" && f.w > 8 && f.h > 5.5) {
    const rail = Math.min(2.6, f.w * 0.16, f.h * 0.22);
    out.push({ r: [x0 + rail, Y(yt - rail), x1 - x0 - rail * 2, yt - yb - rail * 2], thin: true });
  }
  if (style === "gola") {
    if (f.kind === "drawer" ? f.top : true) out.push({ band: [x0, Y(yt), x1 - x0, 1.2] });
    return out;
  }
  // the pull: a bar across a drawer, up the edge of a door
  if (f.kind === "drawer") {
    const len = style === "shaker" ? Math.min(4.5, f.w * 0.3) : Math.min(f.w * 0.42, 14);
    const cy = f.h > 9 ? yt - Math.min(3.4, f.h * 0.3) : (yb + yt) / 2;
    const cx = (x0 + x1) / 2;
    out.push({ pull: [cx - len / 2, Y(cy), cx + len / 2, Y(cy)] });
  } else {
    const len = style === "shaker" ? 3.6 : Math.min(9, f.h * 0.32);
    const x = f.pull === "l" ? x0 + 1.9 : x1 - 1.9;
    const cy = yt - 2 - len / 2;
    out.push({ pull: [x, Y(cy - len / 2), x, Y(cy + len / 2)] });
  }
  return out;
}

export default function PieceDrawing({ model, sizes, size, style = null, bare = false, className = "" }) {
  const big = bare ? size : sizes.reduce((a, s) => ({ w: Math.max(a.w, s.w), d: Math.max(a.d, s.d), h: Math.max(a.h, s.h) }), { w: 0, d: 0, h: 0 });
  const pad = bare ? BARE : PAD;
  const tall = model === "vanity" ? big.h + 13 + 1.25 : big.h;
  const VW = bare ? pad.l + big.w + pad.r : PAD.l + big.w + GAP + big.d + PAD.r;
  const VH = pad.t + tall + pad.b;
  const floor = pad.t + tall; // the floor, in drawing units from the top
  const Y = (y) => floor - y;
  const P = partsOf(model, size);
  const look = style ?? MODEL_STYLE[model] ?? "slab";
  // the top drawer of each column takes a handleless channel
  const tops = new Map();
  for (const f of P.fronts) {
    if (f.kind !== "drawer") continue;
    const key = f.x.toFixed(2);
    if (!tops.has(key) || f.y > tops.get(key).y) tops.set(key, f);
  }
  for (const f of tops.values()) f.top = true;

  const fx = pad.l; // the front's left
  const sx = pad.l + big.w + GAP; // the side's left
  const lo = P.hang ?? 0; // the height measured is the piece's own (a vanity's box, not its hanging height)
  const dimY = floor + 7; // the width's and depth's line
  const dimX = fx - 6.5; // the height's line

  const pct = (x, y) => ({ left: `${(x / VW) * 100}%`, top: `${(y / VH) * 100}%` });

  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${VW} / ${VH}` }}>
      <svg viewBox={`0 0 ${VW} ${VH}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
          {/* the floor (and the wall behind a vanity) */}
          <path d={`M${fx - (bare ? 3 : 4)} ${floor}H${bare ? fx + big.w + 3 : sx + big.d + 3}`} className="text-ink/35" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="0" />
          {P.hang != null && !bare && <path d={`M${sx} ${floor}V${PAD.t - 2}`} className="text-ink/30" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="5 4" />}

          {/* the front */}
          <g transform={`translate(${fx} 0)`} className="text-ink">
            {P.plinth && <rect x={P.plinth.x} y={Y(P.plinth.h)} width={P.plinth.w} height={P.plinth.h} fill="rgb(42 33 27 / 0.75)" stroke="none" />}
            {P.legs.map((l, i) => (
              <rect key={`l${i}`} x={l.x} y={Y(l.y + l.h)} width={l.w} height={l.h} strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
            ))}
            {P.boxes.map((b, i) => (
              <rect key={`b${i}`} x={b.x} y={Y(b.y + b.h)} width={b.w} height={b.h} strokeWidth="1.4" vectorEffect="non-scaling-stroke" fill="#fff" />
            ))}
            {P.shelves?.map((y, i) => (
              <rect key={`sh${i}`} x={0.6} y={Y(y + 1)} width={size.w - 1.2} height={1} strokeWidth="1" vectorEffect="non-scaling-stroke" fill="#fff" />
            ))}
            {P.divider && <path d={`M${P.divider.x} ${Y(P.divider.y0)}V${Y(P.divider.y1)}`} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />}
            {P.ledge && <rect x={P.ledge.x} y={Y(P.ledge.y + P.ledge.h)} width={P.ledge.w} height={P.ledge.h} strokeWidth="1" vectorEffect="non-scaling-stroke" fill="#fff" />}
            {P.fronts.map((f, i) =>
              frontLines(f, look, Y).map((q, k) =>
                q.glass ? (
                  <rect key={`f${i}-${k}`} x={q.glass[0]} y={q.glass[1]} width={q.glass[2]} height={q.glass[3]} strokeWidth="1.6" vectorEffect="non-scaling-stroke" fill="rgb(42 33 27 / 0.07)" />
                ) : q.line ? (
                  <path key={`f${i}-${k}`} d={`M${q.line[0]} ${q.line[1]}H${q.line[2]}`} strokeWidth="0.8" vectorEffect="non-scaling-stroke" className="text-ink/45" />
                ) : q.knob ? (
                  <circle key={`f${i}-${k}`} cx={q.knob[0]} cy={q.knob[1]} r={q.knob[2]} strokeWidth="1.3" vectorEffect="non-scaling-stroke" fill="#fff" />
                ) : q.r ? (
                  <rect key={`f${i}-${k}`} x={q.r[0]} y={q.r[1]} width={q.r[2]} height={q.r[3]} strokeWidth={q.thin ? 0.8 : 1} vectorEffect="non-scaling-stroke" className={q.thin ? "text-ink/55" : ""} />
                ) : q.band ? (
                  <rect key={`f${i}-${k}`} x={q.band[0]} y={q.band[1]} width={q.band[2]} height={q.band[3]} fill="rgb(42 33 27 / 0.85)" stroke="none" />
                ) : (
                  <path key={`f${i}-${k}`} d={`M${q.pull[0]} ${q.pull[1]}L${q.pull[2]} ${q.pull[3]}`} strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                ),
              ),
            )}
            {P.top && (
              <rect x={P.top.x} y={Y(P.top.y + P.top.h)} width={P.top.w} height={P.top.h} strokeWidth="1.3" vectorEffect="non-scaling-stroke" fill="#fff" strokeDasharray={P.top.shown ? "4 3" : undefined} />
            )}
          </g>

          {/* the side */}
          {!bare && (
          <g transform={`translate(${sx} 0)`} className="text-ink">
            {P.side.map((s, i) => (
              <rect
                key={`s${i}`}
                x={s.x}
                y={Y(s.y + s.h)}
                width={s.w}
                height={s.h}
                strokeWidth={s.leg ? 1.1 : 1.4}
                vectorEffect="non-scaling-stroke"
                fill={s.leg && P.plinth ? "rgb(42 33 27 / 0.75)" : "#fff"}
                stroke={s.leg && P.plinth ? "none" : "currentColor"}
                strokeDasharray={s.shown ? "4 3" : undefined}
              />
            ))}
          </g>
          )}

          {/* the dimensions: width under the front, depth under the side, height at the left */}
          {!bare && (
          <g className="text-oak-deep" strokeWidth="1" vectorEffect="non-scaling-stroke">
            <Dim x1={fx} y1={dimY} x2={fx + size.w} y2={dimY} ext={[floor + 1, dimY + 1.5]} />
            <Dim x1={sx} y1={dimY} x2={sx + size.d} y2={dimY} ext={[floor + 1, dimY + 1.5]} />
            <Dim x1={dimX} y1={Y(lo)} x2={dimX} y2={Y(lo + size.h)} ext={[fx - 1, dimX - 1.5]} vertical />
          </g>
          )}
        </g>
      </svg>
      {!bare && (
        <>
      <Figure at={pct(fx + size.w / 2, dimY + 3.4)}>{size.w} in</Figure>
      <Figure at={pct(sx + size.d / 2, dimY + 3.4)}>{size.d} in</Figure>
      <Figure at={pct(dimX - 3.2, Y(lo + size.h / 2))} vertical>
        {size.h} in
      </Figure>
      <Label at={pct(fx, PAD.t)}>Front</Label>
      <Label at={pct(sx, PAD.t)}>Side</Label>
        </>
      )}
    </div>
  );
}

// a dimension line, its extension lines and an architect's slash at each end
function Dim({ x1, y1, x2, y2, ext, vertical = false }) {
  const s = 1.1;
  const slash = (x, y) => `M${x - s} ${y + s}L${x + s} ${y - s}`;
  const extend = vertical
    ? `M${ext[0]} ${y1}H${ext[1]}M${ext[0]} ${y2}H${ext[1]}`
    : `M${x1} ${ext[0]}V${ext[1]}M${x2} ${ext[0]}V${ext[1]}`;
  return (
    <>
      <path d={extend} vectorEffect="non-scaling-stroke" className="opacity-60" />
      <path d={`M${x1} ${y1}L${x2} ${y2}`} vectorEffect="non-scaling-stroke" />
      <path d={`${slash(x1, y1)}${slash(x2, y2)}`} vectorEffect="non-scaling-stroke" strokeWidth="1.6" />
    </>
  );
}

function Figure({ at, vertical = false, children }) {
  return (
    <span
      className={`pointer-events-none absolute whitespace-nowrap bg-white px-1.5 font-display text-[12px] font-semibold leading-none tabular-nums text-oak-deep 700:text-[13px] ${vertical ? "-translate-x-1/2 -translate-y-1/2 -rotate-90" : "-translate-x-1/2 -translate-y-1/2"}`}
      style={at}
    >
      {children}
    </span>
  );
}

function Label({ at, children }) {
  return (
    <span className="pointer-events-none absolute -translate-y-[calc(100%+6px)] font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] text-muted 700:text-[11px]" style={at}>
      {children}
    </span>
  );
}
