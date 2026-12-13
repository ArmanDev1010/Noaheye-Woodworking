"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Logo from "@/components/UI/Logo";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { AREA_TARGETS, COUNTIES_TEXT } from "@/data/areas";
import { phoneDisplay, phoneHref } from "@/data/business";

// Where we work (12-12; 12-13, the user: the counties only, no radius and no
// base; then a radar "like we did for HB Links", the places we mean to give
// pages to in a panel, the layout after Vista's; then: ten big places with
// Los Angeles among them, "the map from google, like you did for Vista", the
// places in more columns than rows). As Vista's: Google's own map (no key,
// no pin of its own, at zoom 10), grayed and softened toward the stone, is
// the section's ground from under the heading to its foot, out of reach of
// the pointer; centred on the places, drawn at the scale (--s, worked out on
// each resize) that fits them in the band above the panel (its sides run
// past the edges, taking its buttons out of view; its foot, with Google's
// marks, at the section's foot); the places in a frosted panel under it,
// five across from 1080px. As it comes into view the places come up from
// the middle of the three counties outward; then rings sweep out from there,
// as HB Links' did, each place lighting up and pinging as a ring passes it,
// while the section is in view. Its names sit where they don't cover one
// another (placed on each resize); pointing at one in the panel, or tapping
// it, marks it on the map.

// Where a place sits on Google's map, in pixels from its centre at full size
// (Web Mercator, Google's: 256px tiles, doubling with each zoom)
const ZOOM = 10;
const WORLD = 256 * 2 ** ZOOM;
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const unmerc = (m) => ((2 * Math.atan(Math.exp(m)) - Math.PI / 2) * 180) / Math.PI;
const lats = AREA_TARGETS.map((p) => p.at[0]);
const lngs = AREA_TARGETS.map((p) => p.at[1]);
const CENTER = [unmerc((merc(Math.min(...lats)) + merc(Math.max(...lats))) / 2), (Math.min(...lngs) + Math.max(...lngs)) / 2];
const toPx = ([lat, lng]) => [((lng - CENTER[1]) / 360) * WORLD, ((merc(CENTER[0]) - merc(lat)) / (2 * Math.PI)) * WORLD];
const MAP_SRC = `https://maps.google.com/maps?ll=${CENTER[0].toFixed(4)},${CENTER[1].toFixed(4)}&z=${ZOOM}&t=m&hl=en&output=embed`;

const PLACES = AREA_TARGETS.map((p) => ({ ...p, xy: toPx(p.at) }));
// the places' box (centred), and the middle of the three counties, where the
// rings start
const HALF = { w: Math.max(...PLACES.map((p) => Math.abs(p.xy[0]))), h: Math.max(...PLACES.map((p) => Math.abs(p.xy[1]))) };
const MIDDLE = toPx([34.1, -118.445]);
const dist = (p) => Math.hypot(p.xy[0] - MIDDLE[0], p.xy[1] - MIDDLE[1]);
const FAR = Math.max(...PLACES.map(dist));
const REACH = FAR * 1.14; // where a ring fades out
// each place: when a ring (eased out, as its CSS: cubic-bezier(1/3, 2/3,
// 2/3, 1) is exactly 1 - (1 - t)²) reaches it, as a share of the sweep, how
// bright it lights (the farther, the softer, as HB Links') and when it comes
// up at first
const TIMING = Object.fromEntries(
  PLACES.map((p) => {
    const d = dist(p);
    const pd = 1 - Math.sqrt(1 - d / REACH);
    return [p.slug, { pd, g: 1 - 0.5 * pd, pop: 0.35 + (d / FAR) * 0.75 }];
  })
);

const TAG = "whitespace-nowrap rounded-full px-2.5 py-[5px] text-[12px] leading-none 1080:text-[13px]";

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
  const { s, cx, cy, area } = geo;
  const px = ([x, y]) => [cx + x * s, cy + y * s];
  const [mx, my] = px(MIDDLE);
  const small = area.x1 - area.x0 < 560;
  const pts = PLACES.map((p) => {
    const [x, y] = px(p.xy);
    const [w, h] = sizes[p.slug] ?? [0, 0];
    return { ...p, x, y, w, h, spots: w ? spotsFor(x, y, w, h, small) : [] };
  });
  const points = [...pts.map((p) => ({ id: p.slug, x: p.x - 6, y: p.y - 6, w: 12, h: 12 })), { id: "middle", x: mx - 20, y: my - 20, w: 40, h: 40 }];
  const near = (p) => pts.filter((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 110).length;
  const orders = [
    [...pts].sort((a, b) => near(b) - near(a) || Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my)),
    [...pts].sort((a, b) => a.x - b.x),
    [...pts].sort((a, b) => b.x - a.x),
  ];
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) orders.push([...orders[0]].sort(() => rand() - 0.5));
  let tags = null;
  let score = null;
  for (const order of orders) {
    const mine = [];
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
  return { pts, points, tags, mx, my, reach: REACH * s };
}

function Radar({ geo, sizes, active }) {
  const L = useMemo(() => layout(geo, sizes), [geo, sizes]);
  const { pts, tags, mx, my, reach } = L;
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
      {/* the rings, two out at a time, fading out under the heading */}
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_96px)]">
        {[0, 1].map((k) => (
          <span key={k} className="ar-ring-o absolute" style={{ left: mx - reach, top: my - reach, width: reach * 2, height: reach * 2, "--k": k }}>
            <span className="ar-ring block h-full w-full rounded-full border border-oak-deep/60 bg-[radial-gradient(closest-side,rgb(203_165_113/0)_70%,rgb(203_165_113/0.28)_100%)]" />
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
              strokeOpacity={on ? 0.85 : 0.45}
              strokeWidth="1"
              className="ar-fade"
              style={{ "--d": `${(TIMING[p.slug].pop + 0.2).toFixed(2)}s` }}
            />
          );
        })}
      </svg>

      {/* the places: a light and a ping as a ring passes, the point */}
      {pts.map((p) => {
        const on = active?.slug === p.slug;
        const t = TIMING[p.slug];
        const ring = { "--pd": t.pd.toFixed(3), "--g": t.g.toFixed(2) };
        return (
          <span key={p.slug} className="absolute" style={{ left: p.x, top: p.y }}>
            <span
              className="ar-glow absolute left-0 top-0 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(203_165_113/0.95)_0%,rgb(203_165_113/0.4)_45%,rgb(203_165_113/0)_70%)]"
              style={ring}
            />
            <span className="ar-ping absolute left-0 top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-oak-deep" style={ring} />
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
      <span className="ar-dot absolute" style={{ left: mx, top: my, "--d": "0.2s" }}>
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
  const zone = useRef(null); // the map's ground: from under the heading to the foot
  const band = useRef(null); // the part of it the places are drawn in, above the panel
  const measure = useRef(null);
  const [play, setPlay] = useState(null); // null (all shown), "wait", "go"
  const [live, setLive] = useState(false); // in view: the rings run
  const [geo, setGeo] = useState(null);
  const [sizes, setSizes] = useState(null);
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const active = hover ?? picked;

  // the map's scale and middle, to fit the places in the band; the names' sizes
  useEffect(() => {
    const z = zone.current;
    const b = band.current;
    const m = measure.current;
    if (!z || !b || !m) return;
    const run = () => {
      const zr = z.getBoundingClientRect();
      const r = b.getBoundingClientRect();
      if (!zr.width || !r.height) return;
      const w = zr.width;
      const top = r.top - zr.top;
      const zh = r.height;
      const wide = w >= 700;
      const padX = wide ? 110 : 40;
      const padY = wide ? 40 : 26;
      const s = Math.min((w - 2 * padX) / (2 * HALF.w), (zh - 2 * padY) / (2 * HALF.h), 1);
      const sz = {};
      for (const el of m.children) sz[el.dataset.id] = [Math.ceil(el.offsetWidth), Math.ceil(el.offsetHeight)];
      setGeo({ w: Math.round(w), h: Math.round(zr.height), s, cx: w / 2, cy: top + zh / 2, area: { x0: 12, y0: top + 6, x1: w - 12, y1: top + zh - 4 } });
      setSizes(sz);
    };
    const ro = new ResizeObserver(run);
    ro.observe(z);
    ro.observe(b);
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
  // Google's map, scaled: its middle on the band's, its foot at the section's
  const map = geo && {
    left: geo.cx,
    top: geo.cy,
    width: (geo.w + 128) / geo.s,
    height: (2 * (geo.h - geo.cy)) / geo.s,
    transform: `translate(-50%, -50%) scale(${geo.s})`,
  };

  return (
    <section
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
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {map && (
            <iframe
              title="Map of Los Angeles, Ventura and Orange counties"
              src={MAP_SRC}
              tabIndex={-1}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute origin-center border-0 [filter:grayscale(1)_contrast(0.9)_brightness(1.05)]"
              style={map}
            />
          )}
          <div className="absolute inset-0 bg-stone/40" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-stone to-stone/0 700:h-28" />
        </div>
        {geo && sizes && <Radar geo={geo} sizes={sizes} active={active} />}

        {/* the names, measured (same classes) for their places on the map */}
        <div ref={measure} aria-hidden="true" className="invisible pointer-events-none absolute left-0 top-0">
          {AREA_TARGETS.map((p) => (
            <span key={p.slug} data-id={p.slug} className={`absolute left-0 top-0 ${TAG}`}>
              {p.name}
            </span>
          ))}
        </div>

        <div className={EDGE}>
          <div className={WRAP}>
            <div ref={band} className="h-[clamp(300px,88vw,380px)] 550:h-[420px] 700:h-[460px] 1080:h-[clamp(440px,calc(100*var(--svh)-340px),560px)]" />

            {/* the places: names for now, links once they have pages */}
            <div className="relative rounded-[26px] border border-white/70 bg-stone/75 p-2 shadow-[0_30px_80px_-40px_rgb(42_33_27/0.5)] backdrop-blur-md 550:p-2.5">
              <ul aria-label="Cities and areas we serve" className="grid grid-cols-2 gap-px overflow-hidden rounded-[18px] bg-ink/10 1080:grid-cols-5">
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
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-[18px] border border-dashed border-oak-deep/40 px-4 py-3.5 text-[14.5px] leading-snug">
                <p className="pointer-events-none text-ink/85">And every town between them, across {COUNTIES_TEXT}.</p>
                {phone && (
                  <p className="pointer-events-none text-muted">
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
    </section>
  );
}
