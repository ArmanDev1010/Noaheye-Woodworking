"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Logo from "@/components/UI/Logo";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { AREA_TARGETS, COUNTIES_TEXT, SERVICE_COUNTIES, toMiles } from "@/data/areas";
import { COUNTY_LINES, LAND, OUR_COUNTIES } from "@/data/areaMap";
import { phoneDisplay, phoneHref } from "@/data/business";

// Where we work (12-12; 12-13, the user: the counties only, no radius and no
// base; then: a radar "like we did for HB Links", the places we mean to give
// pages to instead of the ZIP check and the towns' chips, the layout after
// Vista's "but make it your own"). As Vista's, the map is the section's
// ground from under the heading to its foot and the places sit in a frosted
// panel over it; ours is drawn (the coast, the islands and the county lines,
// data/areaMap.js), framed on the places, with the panel at its side on a
// wide screen. As it comes into view the counties' land borders draw
// themselves, the counties light up and the places come up from the middle
// of the three counties outward; then rings sweep out from there, as HB
// Links' did, each place lighting up as a ring passes it, while the section
// is in view. Its names sit where they don't cover one another (placed on
// each resize), the rest are in the panel; pointing at one there, or tapping
// it, marks it and lights its county.

const NAMES = {
  "Los Angeles": [34.33, -118.12],
  Ventura: [34.32, -118.83],
  Orange: [33.86, -117.92],
};
const OCEAN = [33.84, -118.76];

// the places' box in miles (the middle of the three counties in it)
const BOX = AREA_TARGETS.reduce(
  (b, p) => ({ x0: Math.min(b.x0, p.xy[0]), x1: Math.max(b.x1, p.xy[0]), y0: Math.min(b.y0, p.xy[1]), y1: Math.max(b.y1, p.xy[1]) }),
  { x0: 0, x1: 0, y0: 0, y1: 0 }
);
const FAR = Math.max(...AREA_TARGETS.map((p) => Math.hypot(...p.xy)));
const REACH = FAR * 1.14; // where a ring fades out, in miles
// each place: when a ring (eased out, as its CSS: cubic-bezier(1/3, 2/3,
// 2/3, 1) is exactly 1 - (1 - t)²) reaches it, as a share of the sweep, and
// how bright it lights (the farther, the softer, as HB Links')
const TIMING = Object.fromEntries(
  AREA_TARGETS.map((p) => {
    const d = Math.hypot(...p.xy);
    const pd = 1 - Math.sqrt(1 - d / REACH);
    return [p.slug, { pd, g: 1 - 0.5 * pd, pop: 1.15 + (d / FAR) * 0.75 }];
  })
);

const TAG = "whitespace-nowrap rounded-full px-2.5 py-[5px] text-[12px] leading-none 1080:text-[13px]";
const AREA_NAME = "whitespace-nowrap font-display text-[12px] font-semibold 1080:text-[13px]";

// Where a name goes beside its point: the eight ways round it, nearest
// first (right, then the diagonals right, left…), right beside it or out on
// a leader line; the first spot that covers no other name, point or line and
// stays in the map's part wins. The places are taken in a few orders (the
// most crowded first, west to east, and a few shuffles) and the order that
// names the most of them, then the nearest, is kept. A name with no spot
// isn't shown (the panel has it; pointed at there, it's shown anyway).
const WAYS = [
  ["e", 0],
  ["ne", 0.8],
  ["se", 1],
  ["w", 0.5],
  ["n", 1.2],
  ["s", 1.3],
  ["nw", 1.5],
  ["sw", 1.7],
];
function spotAt(way, g, x, y, w, h) {
  const d = g * 0.72;
  if (way === "e") return { x: x + g, y: y - h / 2, w, h };
  if (way === "w") return { x: x - g - w, y: y - h / 2, w, h };
  if (way === "n") return { x: x - w / 2, y: y - g - h, w, h };
  if (way === "s") return { x: x - w / 2, y: y + g, w, h };
  if (way === "ne") return { x: x + d, y: y - d - h, w, h };
  if (way === "nw") return { x: x - d - w, y: y - d - h, w, h };
  if (way === "se") return { x: x + d, y: y + d, w, h };
  return { x: x - d - w, y: y + d, w, h };
}
// out on a leader line: sixteen ways round, farther and farther (on a
// small map only the nearer two: long lines across it read as a tangle)
const ANGLES = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8);
const FAR_GAPS = [
  [24, 2.5],
  [44, 5],
  [66, 8],
  [90, 11],
];
function spotsFor(x, y, w, h, small) {
  const out = WAYS.map(([way, cost]) => ({ r: spotAt(way, 9, x, y, w, h), cost, line: false }));
  for (const [g, gc] of small ? FAR_GAPS.slice(0, 2) : FAR_GAPS)
    for (const a of ANGLES) {
      const c = Math.cos(a);
      const sn = Math.sin(a);
      const k = g + (Math.abs(c) * w) / 2 + (Math.abs(sn) * h) / 2;
      out.push({ r: { x: x + c * k - w / 2, y: y + sn * k - h / 2, w, h }, cost: gc + (0.6 * (1 - c)) / 2 + 0.6 * Math.abs(sn), line: true });
    }
  return out.sort((p, q) => p.cost - q.cost);
}
const hits = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const inside = (r, a) => r.x >= a.x0 && r.y >= a.y0 && r.x + r.w <= a.x1 && r.y + r.h <= a.y1;
// a leader line from the point to the name's nearest edge
function leaderOf(x, y, r) {
  const ex = Math.min(Math.max(x, r.x), r.x + r.w);
  const ey = Math.min(Math.max(y, r.y), r.y + r.h);
  const len = Math.hypot(ex - x, ey - y) || 1;
  return [x + ((ex - x) / len) * 6, y + ((ey - y) / len) * 6, ex, ey];
}
const crosses = ([x1, y1, x2, y2], r, pad = 2) => {
  for (let t = 0; t <= 1; t += 0.05) {
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (px > r.x - pad && px < r.x + r.w + pad && py > r.y - pad && py < r.y + r.h + pad) return true;
  }
  return false;
};
function bestSpot(it, area, taken, lines, points) {
  for (const sp of it.spots) {
    const r = sp.r;
    if (!inside(r, area)) continue;
    if (taken.some((q) => hits(r, q, 4))) continue;
    if (points.some((q) => q.id !== it.id && hits(r, q, 2))) continue;
    if (lines.some((l) => crosses(l, r))) continue;
    const line = sp.line ? leaderOf(it.x, it.y, r) : null;
    if (line && (taken.some((q) => crosses(line, q)) || points.some((q) => q.id !== it.id && crosses(line, q, 0)))) continue;
    return { cost: sp.cost, r, line };
  }
  return null;
}

function layout(geo, sizes) {
  const { ox, oy, s, area } = geo;
  const px = ([x, y]) => [ox + x * s, oy + y * s];
  const [cx, cy] = px([0, 0]);
  const small = area.x1 - area.x0 < 560;
  const pts = AREA_TARGETS.map((p) => {
    const [x, y] = px(p.xy);
    const [w, h] = sizes[p.slug] ?? [0, 0];
    return { ...p, x, y, w, h, spots: w ? spotsFor(x, y, w, h, small) : [] };
  });
  const points = [...pts.map((p) => ({ id: p.slug, x: p.x - 6, y: p.y - 6, w: 12, h: 12 })), { id: "middle", x: cx - 20, y: cy - 20, w: 40, h: 40 }];
  const taken = [];
  // the counties' and the ocean's names where they're clear of the places
  const fixed = [...OUR_COUNTIES.map((c) => ({ id: c.name, at: NAMES[c.name] })), { id: "ocean", at: OCEAN }].flatMap((n) => {
    const [w, h] = sizes[n.id] ?? [0, 0];
    const [x, y] = px(toMiles(...n.at));
    const r = { x: x - w / 2, y: y - h / 2, w, h };
    if (!w || !inside(r, { x0: area.x0 + 8, y0: area.y0 + 8, x1: area.x1 - 8, y1: area.y1 - 8 }) || points.some((q) => hits(r, q, 10))) return [];
    taken.push(r);
    return [{ id: n.id, x, y }];
  });
  // the places' names
  const near = (p) => pts.filter((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 110).length;
  const orders = [
    [...pts].sort((a, b) => near(b) - near(a) || Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)),
    [...pts].sort((a, b) => a.x - b.x),
    [...pts].sort((a, b) => b.x - a.x),
  ];
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 40; i++) orders.push([...orders[0]].sort(() => rand() - 0.5));
  let tags = null;
  let score = null;
  for (const order of orders) {
    const mine = [...taken];
    const lines = [];
    const got = {};
    let cost = 0;
    for (const p of order) {
      const best = bestSpot({ id: p.slug, x: p.x, y: p.y, spots: p.spots }, area, mine, lines, points);
      if (!best) continue;
      mine.push(best.r);
      if (best.line) lines.push(best.line);
      got[p.slug] = best;
      cost += best.cost;
    }
    const n = Object.keys(got).length;
    if (!score || n > score[0] || (n === score[0] && cost < score[1])) {
      tags = got;
      score = [n, cost];
    }
    if (n === pts.length && cost === 0) break;
  }
  return { pts, points, fixed, tags, cx, cy, reach: REACH * s };
}

function Ground({ geo, county }) {
  const { w, h, s, ox, oy } = geo;
  const uid = "areas-map"; // one map on the page: fixed ids (useId's didn't match after hydration)
  const line = (n) => n / s; // n screen pixels, in miles
  const order = Object.fromEntries(SERVICE_COUNTIES.map((c, i) => [c, i]));
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full">
      <defs>
        <pattern id={`${uid}-sea`} width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5H9" stroke="#e2e2e2" strokeWidth="1" />
        </pattern>
        <clipPath id={`${uid}-land`}>
          <path d={LAND} />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill={`url(#${uid}-sea)`} />
      <g transform={`translate(${ox} ${oy}) scale(${s})`}>
        <path d={LAND} fill="#ececec" />
        {/* the three counties, lit one after another; the one of the place pointed at in oak */}
        <g clipPath={`url(#${uid}-land)`}>
          {OUR_COUNTIES.map((c) => (
            <g key={c.name} className="ar-light" style={{ "--d": `${(0.5 + order[c.name] * 0.28).toFixed(2)}s` }}>
              <path d={c.d} fill="#ffffff" />
              <path d={c.d} fill="#cba571" className={`transition-opacity duration-300 ${county === c.name ? "opacity-20" : "opacity-0"}`} />
            </g>
          ))}
          <path d={COUNTY_LINES} fill="none" stroke="#c9c9c9" strokeWidth={line(1)} strokeDasharray={`${line(5)} ${line(4)}`} />
        </g>
        <path d={LAND} fill="none" stroke="#a9a9a9" strokeWidth={line(1)} strokeLinejoin="round" />
        {/* their land borders, drawing themselves */}
        {OUR_COUNTIES.flatMap((c) =>
          c.borders.map((d, i) => (
            <path
              key={`${c.name}-${i}`}
              d={d}
              pathLength="1"
              fill="none"
              stroke="#8a6236"
              strokeWidth={line(1.5)}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="ar-line"
              style={{ "--d": `${(order[c.name] * 0.28).toFixed(2)}s` }}
            />
          ))
        )}
      </g>
    </svg>
  );
}

function Radar({ geo, sizes, active }) {
  const L = useMemo(() => layout(geo, sizes), [geo, sizes]);
  const { pts, fixed, tags, cx, cy, reach } = L;
  // the place pointed at: its name shown even where it had no room
  const lone = useMemo(() => {
    if (!active || tags[active.slug]) return null;
    const p = pts.find((q) => q.slug === active.slug);
    const best = p && bestSpot({ id: p.slug, x: p.x, y: p.y, spots: p.spots }, geo.area, [], [], L.points);
    return best ? { ...best, slug: p.slug } : null;
  }, [active, tags, pts, geo.area, L.points]);
  const shown = (slug) => tags[slug] ?? (lone?.slug === slug ? lone : null);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* the rings, two out at a time, fading out under the heading and at the foot */}
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_96px,#000_calc(100%-64px),transparent)]">
        {[0, 1].map((k) => (
          <span key={k} className="ar-ring-o absolute" style={{ left: cx - reach, top: cy - reach, width: reach * 2, height: reach * 2, "--k": k }}>
            <span className="ar-ring block h-full w-full rounded-full border border-oak-deep/55 bg-[radial-gradient(closest-side,rgb(203_165_113/0)_70%,rgb(203_165_113/0.24)_100%)]" />
          </span>
        ))}
      </div>

      {/* the names' leader lines */}
      <svg width={geo.w} height={geo.h} className="absolute inset-0">
        {pts.map((p) => {
          const t = shown(p.slug);
          if (!t?.line) return null;
          const on = active?.slug === p.slug;
          return (
            <line
              key={p.slug}
              x1={t.line[0]}
              y1={t.line[1]}
              x2={t.line[2]}
              y2={t.line[3]}
              stroke="#4b3c30"
              strokeOpacity={on ? 0.8 : 0.35}
              strokeWidth="1"
              className="ar-fade"
              style={{ "--d": `${(TIMING[p.slug].pop + 0.2).toFixed(2)}s` }}
            />
          );
        })}
      </svg>

      {/* the counties and the ocean, named */}
      {fixed.map((n) => (
        <span
          key={n.id}
          className={`ar-fade absolute -translate-x-1/2 -translate-y-1/2 ${
            n.id === "ocean"
              ? "whitespace-nowrap font-sans text-[13px] italic text-[#8f8f8f]"
              : `${AREA_NAME} text-oak-deep [text-shadow:0_0_3px_#fff,0_0_8px_#fff]`
          }`}
          style={{ left: n.x, top: n.y, "--d": n.id === "ocean" ? "0.6s" : "0.9s" }}
        >
          {n.id === "ocean" ? "Pacific Ocean" : `${n.id} County`}
        </span>
      ))}

      {/* the places: a light as a ring passes, the point, its name */}
      {pts.map((p) => {
        const on = active?.slug === p.slug;
        const t = TIMING[p.slug];
        return (
          <span key={p.slug} className="absolute" style={{ left: p.x, top: p.y }}>
            <span
              className="ar-glow absolute left-0 top-0 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(203_165_113/0.95)_0%,rgb(203_165_113/0.4)_45%,rgb(203_165_113/0)_70%)]"
              style={{ "--pd": t.pd.toFixed(3), "--g": t.g.toFixed(2) }}
            />
            <span
              className="ar-ping absolute left-0 top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-oak-deep"
              style={{ "--pd": t.pd.toFixed(3), "--g": t.g.toFixed(2) }}
            />
            <span className="ar-dot absolute left-0 top-0" style={{ "--d": `${t.pop.toFixed(2)}s` }}>
              <span
                className={`absolute left-0 top-0 block -translate-x-1/2 -translate-y-1/2 rounded-full transition-[width,height,background-color,box-shadow] duration-300 ${
                  on ? "h-3.5 w-3.5 bg-bark shadow-[0_0_0_3px_#cba571]" : "h-2.5 w-2.5 bg-ink shadow-[0_0_0_2px_#ffffff]"
                }`}
              />
            </span>
          </span>
        );
      })}

      {/* the middle of the three counties, where the rings start */}
      <span className="ar-dot absolute" style={{ left: cx, top: cy, "--d": "1s" }}>
        <span className="absolute left-0 top-0 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-bark shadow-[0_8px_18px_-8px_rgb(42_33_27/0.8),0_0_0_3px_rgb(255_255_255/0.9)] 700:h-9 700:w-9">
          <Logo mark className="ar-saw h-[15px] w-[15px] text-oak 700:h-[19px] 700:w-[19px]" />
        </span>
      </span>

      {pts.map((p) => {
        const t = shown(p.slug);
        if (!t) return null;
        const on = active?.slug === p.slug;
        return (
          <span
            key={p.slug}
            className={`ar-fade absolute ${TAG} transition-colors duration-300 ${
              on ? "z-10 bg-bark text-cream shadow-[0_8px_20px_-8px_rgb(42_33_27/0.8)]" : "bg-paper/95 text-ink shadow-[0_6px_16px_-8px_rgb(42_33_27/0.45)]"
            }`}
            style={{ left: t.r.x, top: t.r.y, "--d": `${(TIMING[p.slug].pop + 0.2).toFixed(2)}s` }}
          >
            {p.name}
          </span>
        );
      })}
    </div>
  );
}

export default function Areas() {
  const section = useRef(null);
  const zone = useRef(null); // the map's ground: from under the heading to the foot
  const spot = useRef(null); // the part of it the places are drawn in
  const measure = useRef(null);
  const [play, setPlay] = useState(null); // null (all shown), "wait", "go"
  const [live, setLive] = useState(false); // in view: the rings run
  const [geo, setGeo] = useState(null);
  const [sizes, setSizes] = useState(null);
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const active = hover ?? picked;

  // the map framed on the places, in the part left to them; the names' sizes
  useEffect(() => {
    const z = zone.current;
    const sp = spot.current;
    const m = measure.current;
    if (!z || !sp || !m) return;
    const run = () => {
      const zr = z.getBoundingClientRect();
      const r = sp.getBoundingClientRect();
      if (!zr.width || !r.width) return;
      const area = { x0: r.left - zr.left, y0: r.top - zr.top, x1: r.right - zr.left, y1: r.bottom - zr.top };
      const wide = r.width > 560;
      const padX = wide ? 70 : 34;
      const padY = wide ? 44 : 30;
      const s = Math.min((area.x1 - area.x0 - 2 * padX) / (BOX.x1 - BOX.x0), (area.y1 - area.y0 - 2 * padY) / (BOX.y1 - BOX.y0));
      const ox = (area.x0 + area.x1) / 2 - ((BOX.x0 + BOX.x1) / 2) * s;
      const oy = (area.y0 + area.y1) / 2 - ((BOX.y0 + BOX.y1) / 2) * s;
      const sz = {};
      for (const el of m.children) sz[el.dataset.id] = [Math.ceil(el.offsetWidth), Math.ceil(el.offsetHeight)];
      setGeo({ w: Math.round(zr.width), h: Math.round(zr.height), s, ox, oy, area });
      setSizes(sz);
    };
    const ro = new ResizeObserver(run);
    ro.observe(z);
    ro.observe(sp);
    document.fonts?.ready.then(run);
    return () => ro.disconnect();
  }, []);

  // play once, when a third of the map is in view; the rings run only while
  // any of it is
  useEffect(() => {
    const el = zone.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    if (r.top < window.innerHeight * 0.6 && r.bottom > 0) {
      setPlay("go");
      return () => io.disconnect();
    }
    setPlay("wait");
    const start = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPlay("go");
        start.disconnect();
      },
      { threshold: 0.3 }
    );
    start.observe(el);
    return () => {
      io.disconnect();
      start.disconnect();
    };
  }, []);

  const phone = phoneHref();

  return (
    <section
      ref={section}
      id="areas"
      data-play={play ?? undefined}
      data-radar={live ? "on" : "off"}
      className="areas relative isolate overflow-hidden bg-stone pt-24 700:pt-28"
      aria-labelledby="areas-title"
    >
      <div className={EDGE}>
        <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 1280:grid-cols-[minmax(0,1fr)_auto] 1280:items-end 1280:gap-14">
            <h2
              id="areas-title"
              className="pointer-events-none max-w-[17em] scroll-mt-28 text-balance font-display text-[31px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[42px] 1440:text-[48px]"
            >
              Serving Los Angeles, Ventura and Orange counties
            </h2>
            <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1280:mb-1.5 1280:max-w-[360px]">
              We come to measure for free, then build and install, in homes across all three counties.
            </p>
          </div>
        </div>
      </div>

      <div ref={zone} className="relative mt-6 pb-24 700:mt-8 700:pb-28">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {geo && <Ground geo={geo} county={active?.county ?? null} />}
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-stone to-stone/0 700:h-24" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-stone to-stone/0" />
        </div>
        {geo && sizes && <Radar geo={geo} sizes={sizes} active={active} />}

        {/* the names, measured (same classes) for their places on the map */}
        <div ref={measure} aria-hidden="true" className="invisible pointer-events-none absolute left-0 top-0">
          {AREA_TARGETS.map((p) => (
            <span key={p.slug} data-id={p.slug} className={`absolute left-0 top-0 ${TAG}`}>
              {p.name}
            </span>
          ))}
          {SERVICE_COUNTIES.map((c) => (
            <span key={c} data-id={c} className={`absolute left-0 top-0 ${AREA_NAME}`}>
              {c} County
            </span>
          ))}
          <span data-id="ocean" className="absolute left-0 top-0 whitespace-nowrap font-sans text-[13px] italic">
            Pacific Ocean
          </span>
        </div>

        <div className={EDGE}>
          <div className={WRAP}>
            <div className="grid grid-cols-[minmax(0,1fr)] 1080:grid-cols-[380px_minmax(0,1fr)] 1080:items-end 1080:gap-10 1280:grid-cols-[400px_minmax(0,1fr)] 1440:grid-cols-[420px_minmax(0,1fr)]">
              <div ref={spot} className="h-[clamp(320px,96vw,440px)] 550:h-[460px] 700:h-[500px] 1080:order-2 1080:h-[clamp(540px,calc(100*var(--svh)-270px),680px)]" />

              {/* the places: names for now, links once they have pages */}
              <div className="relative rounded-[26px] border border-white/70 bg-stone/75 p-2 shadow-[0_30px_80px_-40px_rgb(42_33_27/0.5)] backdrop-blur-md 550:p-2.5 1080:order-1">
                <ul aria-label="Cities we serve" className="grid grid-cols-2 gap-px overflow-hidden rounded-[18px] bg-ink/10">
                  {AREA_TARGETS.map((a) => {
                    const on = active?.slug === a.slug;
                    return (
                      <li key={a.slug} className="flex">
                        <button
                          type="button"
                          aria-pressed={picked?.slug === a.slug}
                          onMouseEnter={() => setHover(a)}
                          onMouseLeave={() => setHover(null)}
                          onFocus={() => setHover(a)}
                          onBlur={() => setHover(null)}
                          onClick={() => setPicked((cur) => (cur?.slug === a.slug ? null : a))}
                          className={`flex w-full items-center gap-2.5 px-3.5 py-3 text-left outline-none transition-colors duration-300 focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60 550:px-4 1440:py-3.5 ${
                            on ? "bg-bark text-cream" : "bg-paper text-ink hover:bg-stone"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none h-2 w-2 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-oak" : "bg-oak-deep/70"}`}
                          />
                          <span className="pointer-events-none text-[15px] leading-tight 1440:text-[15.5px]">{a.name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-2 rounded-[18px] border border-dashed border-oak-deep/40 px-4 py-3.5 text-[14.5px] leading-snug">
                  <p className="pointer-events-none text-ink/85">And every town between them, across {COUNTIES_TEXT}.</p>
                  {phone && (
                    <p className="pointer-events-none mt-1 text-muted">
                      Don&apos;t see yours?{" "}
                      <a
                        href={phone}
                        className="pointer-events-auto whitespace-nowrap font-medium tabular-nums text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-bark"
                      >
                        Call {phoneDisplay()}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
