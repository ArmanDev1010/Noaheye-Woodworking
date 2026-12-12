"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HiArrowRight, HiCheck, HiOutlineHome, HiOutlineMapPin, HiOutlinePhone } from "react-icons/hi2";
import Logo from "@/components/UI/Logo";
import PillButton from "@/components/UI/PillButton";
import { EDGE, SECTION, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { AREA_GROUPS, AREA_PLACES, SERVICE_BASE, milesOf } from "@/data/areas";
import { COUNTY_LINES, LAND } from "@/data/areaMap";
import { phoneDisplay, phoneHref } from "@/data/business";

// Where we work, the homepage's last section (12-12, the user's point 10:
// "An Area we serve section at the end", inspired by Vista's, not a copy;
// Tigran: "about a 60-mile radius from Granada Hills, covering LA, Ventura
// and Orange counties"). Vista's is Google's map with pins and rings;
// ours is drawn, as a cabinet maker draws: the coast, the islands and the
// county lines (public map data, data/areaMap.js), the 60 miles struck from
// Granada Hills like a compass, 20 and 40 inside it, measured along a
// dimension line. As it comes into view the circle opens out from Granada
// Hills and the places come up as it reaches them, then the land inside it
// lights up (once). Beside it: "Is your home in our area?", a ZIP code
// measured from Granada Hills on the map (data/zipMiles.js, loaded on first
// use), and the places by county, each measured on the map when pointed at
// or tapped.
const R = SERVICE_BASE.miles;
const VIEW = 67; // miles from Granada Hills to the map's nearer edges
const GROW = 1.5; // seconds for the circle to open out
const DIM = (-128 * Math.PI) / 180; // the dimension line's way (up and left)
const NAMES = [
  { name: "Ventura County", at: [-42, -18] },
  { name: "Los Angeles County", at: [42, -6] },
  { name: "Orange County", at: [46, 50] },
];
const OCEAN = { name: "Pacific Ocean", at: [-36, 44] };
// when the opening circle (easing out, cubic) reaches `miles`
const reach = (miles) => GROW * (1 - Math.cbrt(Math.max(0, 1 - Math.min(miles, R) / R)));

const LABEL = {
  r: { dx: 8, dy: 4.5, anchor: "start" },
  l: { dx: -8, dy: 4.5, anchor: "end" },
  a: { dx: 0, dy: -9, anchor: "middle" },
  b: { dx: 0, dy: 18, anchor: "middle" },
};

function AreaMap({ shown }) {
  const box = useRef(null);
  // one map on the page: fixed ids (useId's didn't match after hydration, as
  // BuildStage's didn't)
  const uid = "areas-map";
  const [size, setSize] = useState({ w: 900, h: 620 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width && height) setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = size;
  const s = Math.min(w, h) / (2 * VIEW);
  const cx = w / 2;
  const cy = h / 2;
  const px = ([x, y]) => [cx + x * s, cy + y * s];
  const small = s < 3.6;
  const line = (n) => n / s; // n screen pixels, in miles

  // the place being measured: its point, kept inside the map
  let to = null;
  if (shown) {
    const [x, y] = px(shown.xy);
    to = { x: Math.min(w - 14, Math.max(14, x)), y: Math.min(h - 14, Math.max(14, y)) };
  }
  const tick = (r) => {
    const [ux, uy] = [Math.cos(DIM), Math.sin(DIM)];
    const [nx, ny] = [-uy, ux];
    const [x, y] = [cx + ux * r * s, cy + uy * r * s];
    return { x, y, nx, ny };
  };

  return (
    <div ref={box} className="pointer-events-none absolute inset-0">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={`${uid}-sea`} width="9" height="9" patternUnits="userSpaceOnUse">
            <path d="M0 4.5H9" stroke="#e4e4e4" strokeWidth="1" />
          </pattern>
          <clipPath id={`${uid}-ring`}>
            <circle r={R} />
          </clipPath>
          <clipPath id={`${uid}-land`}>
            <path d={LAND} />
          </clipPath>
        </defs>

        <rect width={w} height={h} fill={`url(#${uid}-sea)`} />
        <g transform={`translate(${cx} ${cy}) scale(${s})`}>
          <path d={LAND} fill="#efefef" />
          <path d={LAND} fill="#ffffff" clipPath={`url(#${uid}-ring)`} className="ar-light" />
          <g clipPath={`url(#${uid}-land)`}>
            <path d={COUNTY_LINES} fill="none" stroke="#c6c6c6" strokeWidth={line(1)} strokeDasharray={`${line(5)} ${line(4)}`} />
          </g>
          <path d={LAND} fill="none" stroke="#a6a6a6" strokeWidth={line(1)} strokeLinejoin="round" />

          <g className="ar-grow">
            {[20, 40].map((r) => (
              <circle key={r} r={r} fill="none" stroke="#cba571" strokeWidth={line(1)} strokeDasharray={`${line(3)} ${line(4)}`} />
            ))}
            <circle r={R} fill="none" stroke="#8a6236" strokeWidth={line(1.6)} />
          </g>
        </g>

        {/* the dimension line: 20, 40 and 60 miles */}
        <g className="ar-fade" style={{ "--d": `${GROW}s` }}>
          <line x1={cx} y1={cy} x2={tick(R).x} y2={tick(R).y} stroke="#8a6236" strokeWidth="1" />
          {[20, 40, R].map((r) => {
            const t = tick(r);
            return (
              <g key={r}>
                <line x1={t.x - t.nx * 5} y1={t.y - t.ny * 5} x2={t.x + t.nx * 5} y2={t.y + t.ny * 5} stroke="#8a6236" strokeWidth="1" />
                <text
                  x={t.x - t.nx * 10}
                  y={t.y - t.ny * 10 + 4}
                  textAnchor="end"
                  className="fill-oak-deep font-display text-[11.5px] font-semibold"
                  paintOrder="stroke"
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeLinejoin="round"
                >
                  {r} mi
                </text>
              </g>
            );
          })}
        </g>

        {/* the counties (not on a small map: no room) and the ocean, named */}
        <g className="ar-fade" style={{ "--d": `${GROW * 0.6}s` }}>
          {[...(small ? [] : NAMES), OCEAN].map((n) => {
            const [x, y] = px(n.at);
            return (
              <text key={n.name} x={x} y={y} textAnchor="middle" className={`fill-[#8f8f8f] font-sans italic ${n === OCEAN ? "text-[14px]" : "text-[13px]"}`}>
                {n.name}
              </text>
            );
          })}
        </g>

        {/* the places, coming up as the circle reaches them */}
        {AREA_PLACES.map((p) => {
          const [x, y] = px(p.xy);
          const l = p.label && (!small || p.small) ? LABEL[p.label] : null;
          return (
            <g key={p.slug} className="ar-dot" style={{ "--d": `${reach(p.miles).toFixed(2)}s` }}>
              <circle cx={x} cy={y} r="3.6" fill="#2a211b" stroke="#ffffff" strokeWidth="1.5" />
              {l && (
                <text
                  x={x + l.dx}
                  y={y + l.dy}
                  textAnchor={l.anchor}
                  className="fill-ink font-sans text-[12.5px]"
                  paintOrder="stroke"
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                >
                  {p.name}
                </text>
              )}
            </g>
          );
        })}

        {/* the one being measured */}
        {to && (
          <g key={`${shown.name}-${shown.zip ?? ""}`} className="ar-measure">
            <line x1={cx} y1={cy} x2={to.x} y2={to.y} stroke="#4b3c30" strokeWidth="1.5" strokeDasharray="5 4" />
            <circle cx={to.x} cy={to.y} r="7" fill="#4b3c30" stroke="#cba571" strokeWidth="2.5" />
          </g>
        )}
      </svg>

      {/* Granada Hills */}
      <div className="absolute" style={{ left: cx, top: cy }}>
        <span className="absolute left-0 top-0 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-bark shadow-[0_6px_16px_-6px_rgb(42_33_27/0.7)] ring-4 ring-white">
          <Logo mark className="h-5 w-auto text-oak" />
        </span>
        <span className="absolute left-6 top-0 -translate-y-1/2 whitespace-nowrap rounded-full bg-white/95 px-2.5 py-1 font-display text-[12px] font-semibold text-ink shadow-[0_6px_16px_-10px_rgb(42_33_27/0.6)]">
          {SERVICE_BASE.name}
        </span>
      </div>

      {to && (
        <div className="absolute" style={{ left: to.x, top: to.y }}>
          <span
            key={`${shown.name}-${shown.zip ?? ""}`}
            className={`ar-tag absolute whitespace-nowrap ${to.y > cy + 4 ? "top-3" : "bottom-3"} rounded-full bg-bark px-3 py-1.5 text-[13px] leading-none text-cream shadow-[0_10px_24px_-12px_rgb(42_33_27/0.8)] ${
              to.x > w - 140 ? "right-0 translate-x-3" : to.x < 140 ? "left-0 -translate-x-3" : "left-0 -translate-x-1/2"
            }`}
          >
            {shown.name} <span className="tabular-nums text-oak">{shown.miles < 1 ? "under a mile" : `${shown.miles} mi`}</span>
          </span>
        </div>
      )}
    </div>
  );
}

const CA = (z) => +z >= 90000 && +z <= 96199;

export default function Areas() {
  const { openStart } = useStartDialog();
  const section = useRef(null);
  const [play, setPlay] = useState(null); // null (all shown), "wait", "go"
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const [zip, setZip] = useState("");
  const [result, setResult] = useState(null);
  const table = useRef(null);
  const inputId = "areas-zip";

  // play once, when most of the map is in view
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.55 && r.bottom > 0) return setPlay("go");
    setPlay("wait");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPlay("go");
        io.disconnect();
      },
      { threshold: 0.3 }
    );
    io.observe(el.querySelector("[data-map]") ?? el);
    return () => io.disconnect();
  }, []);

  const load = useCallback(() => {
    table.current ??= import("@/data/zipMiles");
    return table.current;
  }, []);

  const check = async (e) => {
    e.preventDefault();
    const z = zip.trim();
    setPicked(null);
    if (!/^\d{5}$/.test(z)) return setResult({ kind: "bad" });
    if (!CA(z)) return setResult({ kind: "state", zip: z });
    let data;
    try {
      data = await load();
    } catch {
      table.current = null;
      return setResult({ kind: "error", zip: z });
    }
    const hit = data.ZIP_MILES[z];
    if (!hit) return setResult({ kind: "unknown", zip: z });
    const xy = [hit[0], hit[1]];
    const miles = Math.round(milesOf(xy));
    const town = data.ZIP_TOWNS[hit[2]];
    setResult({ kind: miles <= R ? "in" : miles <= R + 10 ? "edge" : "out", zip: z, place: { name: town, zip: z, xy, miles } });
  };

  const shown = hover ?? picked ?? result?.place ?? null;
  const phone = phoneHref() && (
    <a href={phoneHref()} className="pointer-events-auto whitespace-nowrap font-medium text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-bark">
      {phoneDisplay()}
    </a>
  );

  return (
    <section ref={section} id="areas" data-play={play ?? undefined} className={`areas bg-paper ${EDGE} ${SECTION}`} aria-labelledby="areas-title">
      <div className={WRAP}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 1080:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] 1080:items-end 1080:gap-16">
          <h2
            id="areas-title"
            className="pointer-events-none max-w-[13em] scroll-mt-28 text-balance font-display text-[34px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[46px] 1440:text-[54px]"
          >
            Serving Los Angeles, Ventura and Orange counties
          </h2>
          <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:mb-1.5">
            We work within about {R} miles of {SERVICE_BASE.name}: from Ventura to Anaheim, and from Lancaster to Long Beach.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 [grid-template-areas:'zip'_'map'_'places'] 700:mt-12 1080:grid-cols-[minmax(0,7.4fr)_minmax(0,4.6fr)] 1080:gap-x-8 1080:gap-y-12 1080:[grid-template-areas:'map_zip'_'places_places'] 1440:gap-x-10">
          {/* the map */}
          <div className="[grid-area:map]">
            <div
              data-map
              className="relative h-[clamp(340px,112vw,470px)] overflow-hidden rounded-[28px] border border-line bg-[#f8f8f8] 550:h-[480px] 700:h-[540px] 1080:h-[clamp(560px,calc(74*var(--svh)),700px)]"
            >
              <AreaMap shown={shown} />
            </div>
            <p className="pointer-events-none mt-3 text-[12px] text-muted">
              Map from Natural Earth; ZIP codes from{" "}
              <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer" className="pointer-events-auto underline underline-offset-2 hover:text-ink">
                GeoNames
              </a>
              .
            </p>
          </div>

          {/* is your home in our area? */}
          <div className="flex flex-col rounded-[24px] bg-stone p-5 [grid-area:zip] 550:p-6 1080:mb-[30px] 1440:p-7">
            <h3 className="pointer-events-none font-display text-[20px] font-medium leading-tight tracking-[-0.015em] text-ink 700:text-[22px]">Is your home in our area?</h3>
            <p className="pointer-events-none mt-1.5 text-[15.5px] leading-relaxed text-muted">Type your ZIP code and we&apos;ll measure it from {SERVICE_BASE.name}.</p>
            <form onSubmit={check} className="mt-4 flex gap-2" noValidate>
              <label htmlFor={inputId} className="sr-only">
                Your ZIP code
              </label>
              <input
                id={inputId}
                value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                onFocus={load}
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="ZIP code"
                className="h-12 min-w-0 flex-1 rounded-full border border-line bg-paper px-5 text-[16px] tabular-nums text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted/80 hover:border-bark/30 focus:border-bark focus-visible:ring-4 focus-visible:ring-oak/45"
              />
              <button
                type="submit"
                aria-label="Check this ZIP code"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-bark text-oak outline-none transition-colors duration-300 hover:bg-bark-deep focus-visible:ring-4 focus-visible:ring-oak/45"
              >
                <HiArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
            <div aria-live="polite" className="empty:hidden">
              {result && <Result result={result} phone={phone} onQuote={() => openStart()} />}
            </div>

            {/* the miles, as the map measures them (from 1080px: under it the map is
                right below, its tag says it; on a short screen, not beside a
                result, which says it too) */}
            <div className={`pointer-events-none mt-8 max-1080:hidden 1080:my-auto 1080:py-6 ${result ? "1080:short:hidden" : ""}`} aria-hidden="true">
              <p className="font-display text-[13px] font-semibold text-oak-deep">{shown ? shown.name : "The circle we work in"}</p>
              <p key={shown ? `${shown.name}-${shown.zip ?? ""}` : "all"} className="ar-tag mt-1 flex items-baseline gap-2.5">
                <span className="font-display text-[76px] font-normal leading-none tracking-[-0.04em] text-ink tabular-nums 1440:text-[92px]">
                  {shown ? Math.max(1, shown.miles) : R}
                </span>
                <span className="text-[18px] text-muted">{shown && shown.miles < 1 ? "mile" : "miles"}</span>
              </p>
              <p className="mt-1.5 text-[15px] text-muted">
                {shown ? `from ${SERVICE_BASE.name}` : `around ${SERVICE_BASE.name}`}
              </p>
            </div>
            <ul className="pointer-events-none mt-6 grid gap-3.5 border-t border-ink/10 pt-5 text-[15px] leading-snug text-muted 1080:mt-0">
              <li className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-bark">
                  <HiOutlineMapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  Our base is {SERVICE_BASE.name}, in the San Fernando Valley.
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-bark">
                  <HiOutlineHome className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>The in-home measure is free anywhere in the circle.</span>
              </li>
              {phone && (
                <li className="flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-bark">
                    <HiOutlinePhone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>Just outside it? Call {phone} and ask.</span>
                </li>
              )}
            </ul>
          </div>

          {/* the places, by county */}
          <div className="grid gap-6 [grid-area:places] 1080:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] 1080:gap-x-10 1440:gap-x-14">
            {AREA_GROUPS.map((g) => (
              <div key={g.county}>
                <h3 className="pointer-events-none font-display text-[13px] font-semibold text-oak-deep">{g.county} County</h3>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {g.places.map((p) => {
                    const on = shown?.slug === p.slug;
                    return (
                      <li key={p.slug}>
                        <button
                          type="button"
                          aria-pressed={picked?.slug === p.slug}
                          onMouseEnter={() => setHover(p)}
                          onMouseLeave={() => setHover(null)}
                          onFocus={() => setHover(p)}
                          onBlur={() => setHover(null)}
                          onClick={() => setPicked((cur) => (cur?.slug === p.slug ? null : p))}
                          className={`inline-flex h-9 items-center gap-2 rounded-full border pl-3.5 pr-3 text-[14.5px] outline-none transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-oak/45 ${
                            on ? "border-bark bg-bark text-cream" : "border-line bg-paper text-ink hover:border-bark/35"
                          }`}
                        >
                          <span className="pointer-events-none">{p.name}</span>
                          <span className={`pointer-events-none text-[12.5px] tabular-nums ${on ? "text-oak" : "text-muted"}`}>{p.miles} mi</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Result({ result, phone, onQuote }) {
  const { kind, place } = result;
  const where = place && (
    <>
      <strong className="font-semibold text-ink">{place.name}</strong> ({place.zip}) is {place.miles < 1 ? "under a mile" : `about ${place.miles} miles`} from {SERVICE_BASE.name}
    </>
  );
  const text = "pointer-events-none mt-4 text-[15.5px] leading-relaxed text-muted";
  if (kind === "in")
    return (
      <div className="mt-4">
        <p className="pointer-events-none flex gap-3 text-[15.5px] leading-relaxed text-muted">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-oak text-ink">
            <HiCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>
            {where}. You&apos;re in our area.
          </span>
        </p>
        <PillButton size="sm" look="bark" onClick={onQuote} aria-haspopup="dialog" className="mt-4">
          Get my free quote
        </PillButton>
      </div>
    );
  if (kind === "edge")
    return (
      <p className={text}>
        {where}, just past our usual area. Call us at {phone} and we&apos;ll tell you if we can come.
      </p>
    );
  if (kind === "out") return <p className={text}>{where}, outside the area we work in.</p>;
  if (kind === "state") return <p className={text}>That ZIP code isn&apos;t in California. We work within about {R} miles of {SERVICE_BASE.name}.</p>;
  if (kind === "unknown")
    return (
      <p className={text}>
        We couldn&apos;t find {result.zip} near us. If it&apos;s in Southern California, call us at {phone} and we&apos;ll tell you.
      </p>
    );
  if (kind === "error") return <p className={text}>That didn&apos;t load. Check your connection and try again.</p>;
  return <p className={text}>A ZIP code has five digits.</p>;
}
