"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE_BASE, WRAP } from "@/components/UI/wrap";
import { COUNTIES } from "@/data/areaMap";
import { AREA_TARGETS } from "@/data/areas";
import { phoneDisplay, phoneHref, smsHref } from "@/data/business";

// Where we work (12-18, the user: the counties' model with its pins was
// "too much", pins "make it feel like we serve only those cities", the towns
// "next to each other" as HB Links' and LeTara's are, a color of its own;
// then, on rows by county: "take some inspiration from HB Links or LeTara or
// Vista"). Laid out as theirs, on the bark: the title at the left and its
// line beside it, the ten places (data/areas.js) as tiles side by side, five
// across from 800px, Vista's dashed strip for every town between them, then
// the map in a card under a bar naming what it shows, as LeTara's and
// HB Links'. The map is Google's own (no key), warmed and darkened, with the
// three counties drawn over it as one shaded area and the rest dimmed, the
// way Google shows a business's service area (HB Links' map): no pins, so it
// reads as the whole area. Pointing at a tile, focusing it or tapping it
// marks that town on the map and names its county in the bar. It's a picture
// of the area, not a tool: out of reach of the pointer, its buttons past the
// card's sides. As it comes into view the tiles come up one after another;
// the map's outline draws itself once the map is in view.
//
// Its title names the counties (12-19, the user: "include the counties";
// "From Thousand Oaks to Irvine" and then "We'll come to you" were turned
// down), as he'd say it, not "Serving A, B and C counties" (12-18).

// The counties' outlines (data/areaMap.js) are in miles from ORIGIN, x east,
// y south (data/areas.js once had toMiles): back to latitude and longitude,
// then into Google's own pixels at zoom 9 (Web Mercator: 256px tiles,
// doubling with each zoom), from the middle of the three counties, which is
// where the map is centred.
const ORIGIN = [34.1, -118.445];
const KX = 69.172 * Math.cos((ORIGIN[0] * Math.PI) / 180);
const KY = 69.0;
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const unmerc = (m) => ((2 * Math.atan(Math.exp(m)) - Math.PI / 2) * 180) / Math.PI;

const RINGS = COUNTIES.map(({ name, d }) => ({
  name,
  rings: d
    .split("M")
    .filter((s) => s.trim())
    .map((part) => {
      const n = part.match(/-?\d+(?:\.\d+)?/g).map(Number);
      const ring = [];
      for (let i = 0; i + 1 < n.length; i += 2) ring.push([ORIGIN[0] - n[i + 1] / KY, ORIGIN[1] + n[i] / KX]);
      return ring;
    }),
}));
const ALL = RINGS.flatMap((c) => c.rings.flat());
const LAT = [Math.min(...ALL.map((p) => p[0])), Math.max(...ALL.map((p) => p[0]))];
const LNG = [Math.min(...ALL.map((p) => p[1])), Math.max(...ALL.map((p) => p[1]))];
const CENTER = [unmerc((merc(LAT[0]) + merc(LAT[1])) / 2), (LNG[0] + LNG[1]) / 2];
const WORLD = 256 * 2 ** 9;
const at9 = ([lat, lng]) => [((lng - CENTER[1]) / 360) * WORLD, ((merc(CENTER[0]) - merc(lat)) / (2 * Math.PI)) * WORLD];
// the three counties' box at zoom 9
const SPAN = [((LNG[1] - LNG[0]) / 360) * WORLD, ((merc(LAT[1]) - merc(LAT[0])) / (2 * Math.PI)) * WORLD];
const SHAPES = RINGS.map(({ name, rings }) => ({ name, rings: rings.map((r) => r.map(at9)) }));
// each county's name, outside it on the dimmed map beside a point of its
// edge, a short line to it (inside, it fell on Google's own name for it and
// read as doubled): Ventura west of its line with Santa Barbara County, the
// other two east of theirs
const LABELS = [
  ["Ventura", [34.62, -119.442], -1],
  ["Los Angeles", [34.56, -117.659], 1],
  ["Orange", [33.6, -117.43], 1],
].map(([name, at, side]) => ({ name, xy: at9(at), side }));
const PLACES = AREA_TARGETS.map((p) => ({ ...p, xy: at9(p.at) }));
// three across from 550 to 1079px, these two two wide: four full rows (the
// Valley's name wrapped to three lines in a fifth of the row)
const WIDE = new Set(["los-angeles", "san-fernando-valley"]);
// how far past the card's sides and its top and foot the map runs (screen
// px), Google's buttons and marks with it (the frame credits Google itself)
const PAST = 100;
const PAST_Y = 32;

// a path through screen points
const pathOf = (rings, f) => rings.map((r) => "M" + r.map(([x, y]) => `${f(x, "x")} ${f(y, "y")}`).join("L") + "Z").join("");

// 12-20: a place with a page of its own (`links`: place → path) is a link
// to it, still marking itself on the map when pointed at or focused; on a
// town's page that town (`current`) is marked from the start.
export default function Areas({ links = {}, current = null }) {
  const ref = useRef(null);
  const frame = useRef(null);
  // no script: everything shown; then wait (hidden) → go, the tiles once a
  // quarter of the section is in view, the map once 40% of it is
  const [play, setPlay] = useState(null);
  const [mapPlay, setMapPlay] = useState(null);
  const [size, setSize] = useState(null);
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(current);
  const active = PLACES.find((p) => p.slug === (hover ?? picked));

  useEffect(() => {
    const watch = (el, share, set) => {
      const r = el.getBoundingClientRect();
      // already in view (a link to #areas): no wait
      if (r.top < window.innerHeight * 0.8 && r.bottom > 0) {
        set("go");
        return () => {};
      }
      set("wait");
      const io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          set("go");
          io.disconnect();
        },
        { threshold: share },
      );
      io.observe(el);
      return () => io.disconnect();
    };
    const a = watch(ref.current, 0.25, setPlay);
    const b = watch(frame.current, 0.4, setMapPlay);
    return () => {
      a();
      b();
    };
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      const h = Math.round(e.contentRect.height);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    });
    ro.observe(frame.current);
    return () => ro.disconnect();
  }, []);

  // the counties' box fitted in the frame; Google's map at zoom 9, or 8 on
  // a small frame (scaled to the same size, its names stay readable)
  const fit = size && Math.min((size.w * 0.92) / SPAN[0], (size.h * 0.84) / SPAN[1]);
  const zoom = fit && fit < 0.55 ? 8 : 9;
  const k = fit && fit * 2 ** (9 - zoom);
  const X = (v) => (size.w / 2 + v * fit).toFixed(1);
  const Y = (v) => (size.h / 2 + v * fit).toFixed(1);
  const XY = (v, axis) => (axis === "x" ? X(v) : Y(v));

  return (
    <section id="areas" ref={ref} data-play={play ?? undefined} className="ar relative isolate bg-bark text-cream" aria-labelledby="areas-title">
      <div className={`${EDGE} ${SECTION}`}>
        <div className={WRAP}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 1080:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] 1080:items-end 1080:gap-14">
            <div>
              <Eyebrow dark>Where we work</Eyebrow>
              {/* two rows on a phone too (12-22): "Ventura or Orange County" needs
                  7.6vw there (28px at 360), so a little under the other titles */}
              <h2 id="areas-title" className={`pointer-events-none mt-4 scroll-mt-36 text-cream ${TITLE_BASE} text-[length:min(7.6vw,34px)]`}>
                Anywhere in Los&nbsp;Angeles, Ventura or Orange&nbsp;County
              </h2>
            </div>
            <p className="pointer-events-none max-w-[33em] text-pretty text-[17px] leading-relaxed text-cream/70 700:text-[18px] 1080:mb-1.5">
              Every cabinet is built in our Los Angeles shop, then brought to your home and installed, wherever you are in the three counties.
            </p>
          </div>

          <ul aria-label="Some of the places we work" className="mt-10 grid grid-cols-2 gap-2 550:grid-cols-3 1080:mt-12 1080:grid-cols-5">
            {PLACES.map((p, i) => {
              const on = p === active;
              const href = p.slug !== current ? links[p.slug] : null;
              const Tile = href ? Link : "button";
              const own = href
                ? { href, "data-name": p.name }
                : { type: "button", "aria-pressed": picked === p.slug, "aria-current": p.slug === current ? "page" : undefined, onClick: () => setPicked((s) => (s === p.slug ? null : p.slug)) };
              return (
                <li key={p.slug} className={`ar-cell ${WIDE.has(p.slug) ? "550:col-span-2 1080:col-span-1" : ""}`} style={{ "--i": i }}>
                  <Tile
                    {...own}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHover(p.slug)}
                    onPointerLeave={() => setHover(null)}
                    onFocus={() => setHover(p.slug)}
                    onBlur={() => setHover(null)}
                    className={`group flex h-full min-h-[52px] w-full cursor-pointer items-center gap-2.5 rounded-[14px] border px-3.5 py-3 text-left font-display text-[13.5px] font-semibold leading-tight outline-none transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oak 550:px-4 550:text-[14px] 1080:px-3.5 1080:text-[13.5px] 1280:px-4 1280:text-[14.5px] ${
                      on ? "border-oak bg-oak/[0.16] text-cream" : "border-cream/14 bg-cream/[0.04] text-cream/85 hover:border-cream/30"
                    }`}
                  >
                    <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rotate-45 border border-oak transition-colors duration-300 ${on ? "bg-oak" : ""}`} />
                    {p.name}
                    {href && <HiArrowUpRight aria-hidden="true" className="ml-auto h-3.5 w-3.5 shrink-0 text-oak/70 transition-[rotate,color] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:text-oak" />}
                  </Tile>
                </li>
              );
            })}
          </ul>

          {/* every town between them, as Vista's */}
          <div
            className="ar-cell mt-2 flex flex-col gap-x-6 gap-y-1.5 rounded-[14px] border border-dashed border-oak/50 bg-oak/[0.06] px-4 py-3.5 550:px-5 900:flex-row 900:items-center 900:justify-between"
            style={{ "--i": PLACES.length }}
          >
            <p className="pointer-events-none flex items-center gap-3 text-[15px] leading-snug text-cream/90">
              <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-oak font-display text-[16px] font-semibold leading-none text-ink">
                +
              </span>
              And every town in between, across all three counties
            </p>
            <p className="pointer-events-none pl-9 text-[14.5px] text-cream/65 900:pl-0">
              Not sure about yours?{" "}
              <a href={phoneHref()} className="pointer-events-auto whitespace-nowrap font-semibold text-cream underline decoration-oak decoration-2 underline-offset-4 hover:text-oak">
                Call {phoneDisplay()}
              </a>{" "}
              or{" "}
              <a href={smsHref()} className="pointer-events-auto whitespace-nowrap font-semibold text-cream underline decoration-oak decoration-2 underline-offset-4 hover:text-oak">
                send a text
              </a>
              .
            </p>
          </div>

          {/* the map, in a card under a bar, as LeTara's and HB Links' */}
          <div className="mt-8 rounded-[18px] border border-cream/12 bg-bark-deep">
            <div className="pointer-events-none flex items-center justify-between gap-4 border-b border-cream/12 px-4 py-3.5 font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] 550:px-5 550:text-[11px]">
              <span className="flex min-w-0 items-center gap-3">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rotate-45 bg-oak" />
                <span className="text-cream">Map</span>
                <span aria-hidden="true" className="h-3 w-px shrink-0 bg-cream/20" />
                <span className="truncate text-cream/55">
                  {active ? (
                    <>
                      {active.name}
                      <span className="text-cream/30"> · </span>
                      {active.county}
                      <span className="max-550:hidden"> County</span>
                    </>
                  ) : (
                    <>
                      <span className="550:hidden">LA, Ventura &amp; Orange</span>
                      <span className="max-550:hidden">Los Angeles, Ventura &amp; Orange counties</span>
                    </>
                  )}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-cream/55 max-700:hidden">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px] border border-oak bg-oak/30" />
                Where we work
              </span>
            </div>
            <div className="p-2">
              <div
                ref={frame}
                data-play={mapPlay ?? undefined}
                aria-hidden="true"
                className="ar-map pointer-events-none relative h-[300px] select-none overflow-hidden rounded-[12px] bg-[#221a13] 400:h-[330px] 550:h-[380px] 800:h-[440px] 1080:h-[480px] 1440:h-[540px]"
              >
                {size && (
                  <>
                    {/* (Chrome on iPhone touches the frame before the page's
                        script runs; harmless, so React is told to expect it) */}
                    <iframe
                      suppressHydrationWarning
                      title="Map of Los Angeles, Ventura and Orange counties"
                      src={`https://maps.google.com/maps?ll=${CENTER[0].toFixed(5)},${CENTER[1].toFixed(5)}&z=${zoom}&t=m&hl=en&output=embed`}
                      tabIndex={-1}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="ar-google absolute left-1/2 top-1/2 origin-center border-0"
                      style={{
                        width: `${((size.w + 2 * PAST) / k).toFixed(1)}px`,
                        height: `${((size.h + 2 * PAST_Y) / k).toFixed(1)}px`,
                        transform: `translate(-50%, -50%) scale(${k.toFixed(4)})`,
                      }}
                    />
                    <svg viewBox={`0 0 ${size.w} ${size.h}`} className="absolute inset-0 h-full w-full overflow-visible">
                      {/* the rest of the map dimmed, the counties left clear */}
                      <path className="ar-dim" fillRule="evenodd" d={`M0 0H${size.w}V${size.h}H0Z` + SHAPES.map((c) => pathOf(c.rings, XY)).join("")} />
                      {SHAPES.map((c, r) => (
                        <path
                          key={c.name}
                          className="ar-county"
                          data-on={active?.county === c.name ? "" : undefined}
                          d={pathOf(c.rings, XY)}
                          pathLength="1"
                          style={{ "--r": r }}
                        />
                      ))}
                    </svg>
                    {/* each county's name, a tag on the dimmed map beside its
                        edge (from a 560px frame: on a smaller one there's no
                        room beside the counties, and Google's own names show) */}
                    {size.w >= 560 &&
                      LABELS.map((l) => (
                        <span
                          key={l.name}
                          className="ar-label absolute h-0 w-0"
                          data-off={active ? "" : undefined}
                          style={{ left: `${X(l.xy[0])}px`, top: `${Y(l.xy[1])}px` }}
                        >
                          <span className={`absolute top-0 h-px w-3 bg-oak ${l.side < 0 ? "right-1" : "left-1"}`} />
                          <span
                            className={`absolute top-0 -translate-y-1/2 whitespace-nowrap rounded-[8px] border border-oak/30 bg-[#1a130d]/85 px-2.5 py-1.5 font-display leading-none ${
                              l.side < 0 ? "right-4 text-right" : "left-4"
                            }`}
                          >
                            <span className="block text-[10.5px] font-semibold tracking-[0.22em] text-cream">{l.name.toUpperCase()}</span>
                            <span className="mt-1 block text-[8.5px] font-semibold tracking-[0.3em] text-oak">COUNTY</span>
                          </span>
                        </span>
                      ))}
                    <span className="absolute bottom-2 right-3 font-display text-[9.5px] font-medium tracking-[0.04em] text-cream/40">Map data © Google</span>
                    {active && (
                      <span key={active.slug} className="ar-pin absolute h-0 w-0" style={{ left: `${X(active.xy[0])}px`, top: `${Y(active.xy[1])}px` }}>
                        <span className="absolute left-0 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-oak shadow-[0_2px_8px_rgb(0_0_0/0.5)] ring-[3px] ring-cream" />
                        <span
                          className={`absolute top-0 -translate-y-1/2 whitespace-nowrap rounded-full bg-cream px-2.5 py-1.5 font-display text-[12px] font-semibold leading-none text-ink shadow-[0_6px_16px_-6px_rgb(0_0_0/0.6)] ${
                            active.xy[0] * fit < size.w * 0.18 ? "left-3.5" : "right-3.5"
                          }`}
                        >
                          {active.name}
                        </span>
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
