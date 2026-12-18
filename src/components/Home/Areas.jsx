"use client";

import { useEffect, useRef, useState } from "react";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { COUNTIES, COUNTY_LINES, LAND } from "@/data/areaMap";
import { AREA_TARGETS, COUNTIES_TEXT, SERVICE_COUNTIES } from "@/data/areas";
import { phoneDisplay, phoneHref } from "@/data/business";

// Where we work (12-16, the user: "I dont like the design of the section…
// even the map the radar thing. Lets figure it out"; no islands). The three
// counties as an architect's site model: cut from white card on plywood
// edges, raised off a flat map of the coast round them, with a soft shadow,
// seen from the south a little turned, as the rest of the page's drawings
// are made (the questions' room in 3D, the process's isometric drawing).
// The places we mean to give pages to stand on it as pins with their names;
// beside it (under it on a phone) they're listed by county. Pointing at a
// place or a county in the list marks it on the model. As it comes into
// view the model settles and the pins go in one by one; then it's still.
// Google's map, the radar and the ruled panel are gone.

// ── the model ──────────────────────────────────────────────────────────
// Miles: x east, y south (data/areaMap), from the middle of the counties
const ORIGIN = [34.1, -118.445];
const KX = 69.172 * Math.cos((ORIGIN[0] * Math.PI) / 180);
const KY = 69.0;
const toMiles = ([lat, lng]) => [(lng - ORIGIN[1]) * KX, (ORIGIN[0] - lat) * KY];

const TURN = (-14 * Math.PI) / 180; // a little turned
const TILT = (48 * Math.PI) / 180; // looked at from above the south
const CT = Math.cos(TURN);
const ST = Math.sin(TURN);
const SV = Math.sin(TILT);
const CV = Math.cos(TILT);
const THICK = 3.2; // the card's thickness, in miles (raised to be seen)
const P = (x, y, h = 0) => [x * CT - y * ST, (x * ST + y * CT) * SV - h * CV];
const near = (x, y) => x * ST + y * CT; // larger: nearer the eye
// the ground (at a height) as an SVG transform, for what lies flat on it
const flat = (h) => `matrix(${CT.toFixed(4)} ${(ST * SV).toFixed(4)} ${(-ST).toFixed(4)} ${(CT * SV).toFixed(4)} 0 ${(-h * CV).toFixed(3)})`;

const ring = (d) =>
  d
    .replace(/Z/g, "")
    .split("M")
    .filter(Boolean)[0]
    .split("L")
    .map((p) => p.trim().split(/\s+/).map(Number));
const areaOf = (r) => r.reduce((a, [x0, y0], i) => a + x0 * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y0, 0) / 2;
const f = (v) => v.toFixed(2);
const pts = (list) => list.map((p) => `${f(p[0])},${f(p[1])}`).join(" ");

// the plywood edges toward the eye, far to near, shaded by the way they face
// (smoothed along the coast so its many short edges don't stripe)
const SIDES = (() => {
  const out = [];
  for (const c of COUNTIES) {
    const r = ring(c.d);
    const sign = areaOf(r) > 0 ? 1 : -1;
    const edges = r.map((a, i) => {
      const b = r[(i + 1) % r.length];
      const nx = (b[1] - a[1]) * sign;
      const ny = -(b[0] - a[0]) * sign;
      const len = Math.hypot(nx, ny) || 1;
      return { a, b, see: nx * ST + ny * CT, lit: 0.66 + 0.34 * Math.max(0, (nx * 0.45 + ny * 0.89) / len) };
    });
    edges.forEach((e, i) => {
      if (e.see <= 0) return;
      let s = 0;
      for (let k = -2; k <= 2; k++) s += edges[(i + k + edges.length) % edges.length].lit;
      const lit = s / 5;
      const color = `rgb(${[230, 207, 166].map((v) => Math.round(v * lit)).join(" ")})`;
      out.push({
        near: near((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2),
        points: pts([P(...e.a, THICK), P(...e.b, THICK), P(...e.b, 0), P(...e.a, 0)]),
        color,
      });
    });
  }
  return out.sort((u, v) => u.near - v.near);
})();

// the frame: the counties, a margin round them
const VIEW = (() => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const c of COUNTIES)
    for (const [x, y] of ring(c.d))
      for (const h of [0, THICK]) {
        const [X, Y] = P(x, y, h);
        x0 = Math.min(x0, X);
        x1 = Math.max(x1, X);
        y0 = Math.min(y0, Y);
        y1 = Math.max(y1, Y);
      }
  // rounded: the server's and the browser's sines differ in the last digit
  const r = (v) => Math.round(v * 100) / 100;
  return { x: r(x0 - 5), y: r(y0 - 7), w: r(x1 - x0 + 10), h: r(y1 - y0 + 14) };
})();

// the counties' names, cut into the card where it's empty (ground miles)
const ENGRAVED = {
  "Los Angeles": { at: [14, -33], size: 3.3, lines: ["LOS ANGELES", "COUNTY"] },
  Ventura: { at: [-38, -41], size: 2.9, lines: ["VENTURA", "COUNTY"] },
  Orange: { at: [45, 34], size: 2, lines: ["ORANGE", "COUNTY"] },
};

// ── the pins and their names ───────────────────────────────────────────
const NEEDLE = 5.2;
const PLACES = AREA_TARGETS.map((p, i) => {
  const [x, y] = toMiles(p.at);
  const [fx, fy] = P(x, y, THICK);
  return { ...p, i, foot: [fx, fy], head: [fx, fy - NEEDLE] };
});
// who gets placed first: the crowded middle, then out from it
const ORDER = ["los-angeles", "glendale", "pasadena", "beverly-hills", "santa-monica", "san-fernando-valley", "santa-clarita", "thousand-oaks", "long-beach", "irvine"];

// Montserrat 600, roughly: a name's width in em
const emOf = (s) => [...s].reduce((w, ch) => w + (ch === " " ? 0.28 : ch === ch.toUpperCase() ? 0.7 : 0.57), 0);

const hit = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const crosses = ([x1, y1, x2, y2], r, pad = 0.6) => {
  for (let t = 0.1; t <= 0.9; t += 0.1) {
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    if (x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad) return true;
  }
  return false;
};

// how far a point is from a box
const away = (b, [x, y]) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));

// the engraved names' boxes on the picture (the tags keep off them)
const ENGRAVED_BOXES = Object.values(ENGRAVED).map(({ at, size, lines }) => {
  const w = Math.max(...lines.map((l) => l.length)) * size * 1.02;
  const top = at[1] - size * 0.8;
  const bottom = at[1] + size * 1.25 * (lines.length - 1) + size * 0.3;
  const corners = [
    [at[0] - w / 2, top],
    [at[0] + w / 2, top],
    [at[0] + w / 2, bottom],
    [at[0] - w / 2, bottom],
  ].map(([x, y]) => P(x, y, THICK));
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
});

// the ways a tag can sit from its pin, in the order they're tried (degrees,
// 0 to the right, -90 above)
const WAYS = [0, 180, -90, -35, -145, 35, 145, 90, -60, -120, 60, 120, -15, -165, 15, 165].map((d) => (d * Math.PI) / 180);

// a name's tag beside its pin, or out on a short line where it's crowded;
// not over another tag, a pin or a county's name, inside the frame (null if
// there's no room)
function place(slug, fs, reach, tags) {
  const h = fs * 1.75;
  const pins = PLACES.map((p) => ({ x: p.head[0] - 1.6, y: p.head[1] - 1.6, w: 3.2, h: NEEDLE + 2.4, slug: p.slug }));
  const lines = tags.map((t) => t.line).filter(Boolean);
  const area = { x0: VIEW.x + 0.8, y0: VIEW.y + 0.8, x1: VIEW.x + VIEW.w - 0.8, y1: VIEW.y + VIEW.h - 0.8 };
  const k = fs / 2.5;
  const p = PLACES.find((q) => q.slug === slug);
  const w = emOf(p.name) * fs + fs * 1.1;
  const [hx, hy] = p.head;
  for (const r of [1.4, 3.5, 6, 9, 12, 16].filter((v) => v <= reach).map((v) => v * k)) {
    for (const a of WAYS) {
      const c = Math.cos(a);
      const sn = Math.sin(a);
      // its middle out along that way, its near side r from the pin's head
      const ext = Math.abs(c) * (w / 2) + Math.abs(sn) * (h / 2);
      const x = hx + c * (r + ext) - w / 2;
      const y = hy + sn * (r + ext) - h / 2 + (sn > 0.3 ? NEEDLE * sn : 0);
      const box = { x, y, w, h };
      if (x < area.x0 || y < area.y0 || x + w > area.x1 || y + h > area.y1) continue;
      if (tags.some((t) => hit(box, t, 0.7))) continue;
      if (pins.some((q) => hit(box, q, 0.4))) continue;
      if (ENGRAVED_BOXES.some((e) => hit(box, e, 0.3))) continue;
      if (lines.some((l) => crosses(l, box))) continue;
      // the line to it: from the pin's head to the tag's nearest point (a
      // tag below its pin always has one, the needle being in between)
      const lx = Math.max(x, Math.min(hx, x + w));
      const ly = Math.max(y, Math.min(hy, y + h));
      const line = r > 2 * k || sn > 0.3 ? [hx, hy, lx, ly] : null;
      // one right beside its pin: nearer it than any other, so it can't be
      // read as another's
      if (!line && PLACES.some((q) => q.slug !== slug && away(box, q.head) < away(box, p.head) + 0.8 * k)) continue;
      if (line && (tags.some((t) => crosses(line, t)) || pins.some((q) => q.slug !== slug && crosses(line, q, 0.2)) || ENGRAVED_BOXES.some((e) => crosses(line, e)))) continue;
      return { x, y, w, h, line };
    }
  }
  return null;
}

// every name placed in turn (a name with no room is left to the list)
function layout(fs, reach) {
  const tags = [];
  const out = {};
  for (const slug of ORDER) {
    out[slug] = place(slug, fs, reach, tags);
    if (out[slug]) tags.push(out[slug]);
  }
  return out;
}

// the names a layout left out, each for when it's picked: clear of the tags
// shown if it can be, else where it fits best, the tags it would cover
// hidden while it's there
function picks(fs, reach, shown) {
  const tags = Object.values(shown).filter(Boolean);
  const out = {};
  for (const slug of ORDER) {
    if (shown[slug]) continue;
    const t = place(slug, fs, reach, tags) ?? place(slug, fs, reach, []);
    if (!t) continue;
    t.covers = ORDER.filter((s) => {
      const o = shown[s];
      return o && (hit(t, o, 0.7) || (t.line && crosses(t.line, o)) || (o.line && crosses(o.line, t)));
    });
    out[slug] = t;
  }
  return out;
}

// on a phone the names are drawn larger against the model, and only where
// they fit near their pins (the list under it names every place; one
// picked there is named here too)
const SMALL = layout(3.7, 4.5);
const TAGS = { wide: { fs: 2.5, at: layout(2.5, 16) }, small: { fs: 3.7, at: SMALL, picks: picks(3.7, 16, SMALL) } };

function Model({ on }) {
  const lit = (p) => on?.place === p.slug;
  const county = (name) => on?.county === name || (on?.place && AREA_TARGETS.find((a) => a.slug === on.place)?.county === name);
  return (
    <svg viewBox={`${f(VIEW.x)} ${f(VIEW.y)} ${f(VIEW.w)} ${f(VIEW.h)}`} className="block h-auto w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="am-fade-g" cx="50%" cy="48%" r="62%">
          <stop offset="0.3" stopColor="#fff" />
          <stop offset="0.86" stopColor="#000" />
        </radialGradient>
        <mask id="am-fade" maskUnits="userSpaceOnUse" x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h}>
          <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="url(#am-fade-g)" />
        </mask>
        <clipPath id="am-frame">
          <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} />
        </clipPath>
        <filter id="am-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {/* the coast round it, flat, fading out at the frame */}
      <g clipPath="url(#am-frame)" mask="url(#am-fade)">
        <path d={LAND} transform={flat(0)} fill="#e7e2da" />
        <path d={COUNTY_LINES} transform={flat(0)} fill="none" stroke="#cfc6b9" strokeWidth="0.8" strokeDasharray="3 2.5" vectorEffect="non-scaling-stroke" />
        <text
          transform={`${flat(0)} translate(-44 22)`}
          fontSize="2.6"
          letterSpacing="1.1"
          fill="#c9c1b5"
          fontStyle="italic"
          className="font-display"
        >
          PACIFIC OCEAN
        </text>
      </g>

      <g className="am-model">
        {/* its shadow, then the plywood edges, then the card */}
        <g transform="translate(1.4 2.8)" filter="url(#am-soft)" opacity="0.2">
          {COUNTIES.map((c) => (
            <path key={c.name} d={c.d} transform={flat(0)} fill="#2a211b" />
          ))}
        </g>
        {SIDES.map((s, i) => (
          <polygon key={i} points={s.points} fill={s.color} stroke={s.color} strokeWidth="0.25" />
        ))}
        {COUNTIES.map((c) => (
          <path
            key={c.name}
            d={c.d}
            transform={flat(THICK)}
            fill={county(c.name) ? "#f7eedf" : "#ffffff"}
            stroke="#cdbfa9"
            strokeWidth="0.9"
            vectorEffect="non-scaling-stroke"
            className="transition-[fill] duration-300"
          />
        ))}
        {COUNTIES.flatMap((c) =>
          c.borders.map((b, i) => (
            <path key={`${c.name}${i}`} d={b} transform={flat(THICK)} fill="none" stroke="#b9a88f" strokeWidth="0.9" strokeDasharray="3 2.4" vectorEffect="non-scaling-stroke" />
          ))
        )}
        {COUNTIES.map((c) => {
          const e = ENGRAVED[c.name];
          return (
            <text
              key={c.name}
              transform={`${flat(THICK)} translate(${e.at[0]} ${e.at[1]})`}
              fontSize={e.size}
              fontWeight="600"
              letterSpacing={e.size * 0.32}
              textAnchor="middle"
              fill={county(c.name) ? "#b08d5e" : "#d5c8b4"}
              className="font-display transition-[fill] duration-300"
            >
              {e.lines.map((l, k) => (
                <tspan key={k} x="0" dy={k ? e.size * 1.25 : 0}>
                  {l}
                </tspan>
              ))}
            </text>
          );
        })}
      </g>

      {/* the pins: a needle into the card, a head */}
      {PLACES.map((p) => {
        const on = lit(p);
        const la = p.slug === "los-angeles";
        return (
          <g key={p.slug} className="am-pin" style={{ "--i": p.i }}>
            <ellipse cx={f(p.foot[0])} cy={f(p.foot[1])} rx="1.1" ry={f(1.1 * SV)} fill="#2a211b" opacity="0.22" />
            <line x1={f(p.foot[0])} y1={f(p.foot[1])} x2={f(p.head[0])} y2={f(p.head[1])} stroke="#2a211b" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            {on && <circle cx={f(p.head[0])} cy={f(p.head[1])} r="3" fill="#cba571" opacity="0.35" />}
            <circle
              cx={f(p.head[0])}
              cy={f(p.head[1])}
              r={on ? 1.75 : la ? 1.5 : 1.2}
              fill={on || la ? "#cba571" : "#4b3c30"}
              stroke="#fff"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
              className="transition-[r,fill] duration-300"
            />
          </g>
        );
      })}

      {/* the names: larger on a phone */}
      {Object.entries(TAGS).map(([size, { fs, at, picks = {} }]) => {
        // a name shown only while picked, and the tags it covers meanwhile
        const extra = on?.place && !at[on.place] ? picks[on.place] : null;
        return (
        <g key={size} className={size === "wide" ? "hidden 700:inline" : "700:hidden"}>
          {PLACES.map((p) => {
            const on = lit(p);
            const t = at[p.slug] ?? (on ? extra : null);
            if (!t) return null;
            return (
              <g key={p.slug} className={t === extra ? "am-tag am-pick" : "am-tag"} style={{ "--i": p.i }} opacity={extra?.covers.includes(p.slug) ? 0 : 1}>
                {t.line && <line x1={f(t.line[0])} y1={f(t.line[1])} x2={f(t.line[2])} y2={f(t.line[3])} stroke="#8a6236" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />}
                <rect
                  x={f(t.x)}
                  y={f(t.y)}
                  width={f(t.w)}
                  height={f(t.h)}
                  rx={f(t.h / 2)}
                  fill={on ? "#4b3c30" : "#ffffff"}
                  stroke={on ? "#4b3c30" : "#e2dbd0"}
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                  className="transition-[fill,stroke] duration-300"
                />
                <text
                  x={f(t.x + t.w / 2)}
                  y={f(t.y + t.h / 2 + fs * 0.36)}
                  fontSize={fs}
                  fontWeight="600"
                  textAnchor="middle"
                  fill={on ? "#ffffff" : "#2a211b"}
                  className="font-display transition-[fill] duration-300"
                >
                  {p.name}
                </text>
              </g>
            );
          })}
        </g>
        );
      })}
    </svg>
  );
}

// ── the section ────────────────────────────────────────────────────────
const GROUPS = SERVICE_COUNTIES.map((county) => ({ county, places: AREA_TARGETS.filter((p) => p.county === county) }));

export default function Areas() {
  const ref = useRef(null);
  const [play, setPlay] = useState(null); // null (all shown), "wait", "go"
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const on = hover ?? picked;

  // play once, when a third of the model is in view
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.6 && r.bottom > 0) return setPlay("go");
    setPlay("wait");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPlay("go");
        io.disconnect();
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const same = (a, b) => a && b && a.place === b.place && a.county === b.county;
  const point = (what) => ({
    onMouseEnter: () => setHover(what),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover(what),
    onBlur: () => setHover(null),
    onClick: () => setPicked((cur) => (same(cur, what) ? null : what)),
    "aria-pressed": same(picked, what),
  });
  const phone = phoneHref();

  return (
    <section id="areas" data-play={play ?? undefined} className="am relative isolate overflow-hidden bg-stone py-24 700:py-28" aria-labelledby="areas-title">
      <div className={EDGE}>
        <div className={WRAP}>
          {/* the title across the top; the lede beside it from 1280 */}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 1280:grid-cols-[minmax(0,1fr)_auto] 1280:items-end 1280:gap-14">
            <div>
              <Eyebrow>Where we work</Eyebrow>
              <h2
                id="areas-title"
                className="pointer-events-none mt-4 max-w-[17em] scroll-mt-28 text-balance font-display text-[31px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[42px] 1440:text-[48px]"
              >
                Serving Los Angeles, Ventura and Orange counties
              </h2>
            </div>
            <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1280:mb-1.5 1280:max-w-[360px]">
              We come to measure for free, then build and install, in homes across all three counties.
            </p>
          </div>

          {/* the model, then the places by county; side by side from 1080 */}
          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] 700:mt-8 1080:mt-6 1080:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] 1080:items-center 1080:gap-x-12 1440:grid-cols-[minmax(0,8fr)_minmax(0,5fr)] 1440:gap-x-16">
            {/* the model: past the page's sides on a phone, to be larger */}
            <div ref={ref} className="-mx-7 550:mx-0 1080:-ml-4">
              <Model on={on} />
            </div>

            {/* the places by county: names for now, links once they have pages */}
            <div className="mt-6 700:mt-8 1080:mt-0">
              <div className="grid grid-cols-2 gap-x-6 gap-y-7 1440:gap-x-8">
                {GROUPS.map((g) => (
                  <div key={g.county} className={g.places.length > 1 ? "col-span-2" : ""}>
                    <button
                      type="button"
                      {...point({ county: g.county })}
                      className="rounded-full font-display text-[12px] font-semibold uppercase tracking-[0.14em] text-oak-deep outline-none transition-colors hover:text-bark focus-visible:ring-4 focus-visible:ring-oak/45"
                    >
                      {g.county} County
                    </button>
                    <ul aria-label={`${g.county} County`} className={`mt-2.5 grid border-t border-ink/10 ${g.places.length > 1 ? "grid-cols-2 gap-x-6 1440:gap-x-8" : ""}`}>
                      {g.places.map((p) => {
                        const lit = on?.place === p.slug;
                        return (
                          <li key={p.slug} className="flex border-b border-ink/10">
                            <button
                              type="button"
                              {...point({ place: p.slug })}
                              className={`group flex w-full items-center gap-3 py-3 text-left outline-none transition-colors duration-300 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/45 ${
                                lit ? "text-bark" : "text-ink hover:text-bark"
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none grid h-2.5 w-2.5 shrink-0 place-items-center rounded-full transition-[background-color,scale] duration-300 ${
                                  lit ? "scale-125 bg-oak" : "bg-bark/80"
                                }`}
                              />
                              <span className="pointer-events-none text-[15.5px] leading-tight 1440:text-[16px]">{p.name}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="pointer-events-none mt-7 max-w-[34em] text-pretty text-[15px] leading-relaxed text-muted">
                And every town between them, across {COUNTIES_TEXT}.
                {phone && (
                  <>
                    {" "}
                    Don&apos;t see yours?{" "}
                    <a
                      href={phone}
                      className="pointer-events-auto whitespace-nowrap font-medium tabular-nums text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-bark"
                    >
                      Call {phoneDisplay()}
                    </a>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
