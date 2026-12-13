"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HiArrowRight, HiCheck, HiOutlineHome, HiOutlinePhone, HiOutlineTruck } from "react-icons/hi2";
import PillButton from "@/components/UI/PillButton";
import { EDGE, SECTION, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { AREA_GROUPS, AREA_PLACES, COUNTIES_TEXT, SERVICE_COUNTIES, toMiles } from "@/data/areas";
import { COUNTIES_BOX, COUNTY_LINES, LAND, OUR_COUNTIES } from "@/data/areaMap";
import { phoneDisplay, phoneHref } from "@/data/business";

// Where we work (12-12, the user's point 10, inspired by Vista's, not a
// copy; 12-13, the user: "not mention the 60 miles from Granada, only just
// mention the counties"). Vista's is Google's map with pins and rings; ours
// is drawn, as a cabinet maker draws: the coast, the islands and the county
// lines (public map data, data/areaMap.js), framed on Los Angeles, Ventura
// and Orange counties. As it comes into view their land borders draw
// themselves, the counties light up one after another and the towns come
// up. Beside it: "Is your home in our area?", a ZIP code found on the map
// with its county (data/zips.js, loaded on first use), and the counties
// themselves (from 1080px), each lit on the map when pointed at; under it
// the towns by county, each shown on the map when pointed at or tapped.
const NAMES = {
  "Los Angeles": [34.42, -117.93],
  Ventura: [34.6, -118.99],
  Orange: [33.4, -117.95],
};
const OCEAN = [33.6, -119.0];
const PAD = 22; // px round the three counties
const STAGGER = 0.28; // s between the counties
const order = Object.fromEntries(SERVICE_COUNTIES.map((c, i) => [c, i]));
// each town after its county has lit, west to east within it
const DOT_AT = Object.fromEntries(
  AREA_GROUPS.flatMap((g, gi) => [...g.places].sort((a, b) => a.xy[0] - b.xy[0]).map((p, i) => [p.slug, 1.25 + gi * STAGGER + i * 0.045]))
);

const LABEL = {
  r: { dx: 8, dy: 4.5, anchor: "start" },
  l: { dx: -8, dy: 4.5, anchor: "end" },
  a: { dx: 0, dy: -9, anchor: "middle" },
  b: { dx: 0, dy: 18, anchor: "middle" },
  ar: { dx: 3, dy: -8, anchor: "start" },
};

function AreaMap({ shown, county }) {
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
  const B = COUNTIES_BOX;
  const s = Math.min((w - 2 * PAD) / (B.x1 - B.x0), (h - 2 * PAD) / (B.y1 - B.y0));
  const ox = w / 2 - ((B.x0 + B.x1) / 2) * s;
  const oy = h / 2 - ((B.y0 + B.y1) / 2) * s;
  const px = ([x, y]) => [ox + x * s, oy + y * s];
  const small = s < 3.6;
  const line = (n) => n / s; // n screen pixels, in miles

  // the place being shown: its point, kept inside the map
  let to = null;
  if (shown) {
    const [x, y] = px(shown.xy);
    to = { x: Math.min(w - 14, Math.max(14, x)), y: Math.min(h - 14, Math.max(14, y)) };
  }
  const halo = { paintOrder: "stroke", stroke: "#ffffff", strokeLinejoin: "round" };

  return (
    <div ref={box} className="pointer-events-none absolute inset-0">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={`${uid}-sea`} width="9" height="9" patternUnits="userSpaceOnUse">
            <path d="M0 4.5H9" stroke="#e4e4e4" strokeWidth="1" />
          </pattern>
          <clipPath id={`${uid}-land`}>
            <path d={LAND} />
          </clipPath>
        </defs>

        <rect width={w} height={h} fill={`url(#${uid}-sea)`} />
        <g transform={`translate(${ox} ${oy}) scale(${s})`}>
          <path d={LAND} fill="#efefef" />
          {/* the three counties, lit one after another; the one pointed at in oak */}
          <g clipPath={`url(#${uid}-land)`}>
            {OUR_COUNTIES.map((c) => (
              <g key={c.name} className="ar-light" style={{ "--d": `${(0.5 + order[c.name] * STAGGER).toFixed(2)}s` }}>
                <path d={c.d} fill="#ffffff" />
                <path d={c.d} fill="#cba571" className={`transition-opacity duration-300 ${county === c.name ? "opacity-25" : "opacity-0"}`} />
              </g>
            ))}
            <path d={COUNTY_LINES} fill="none" stroke="#c6c6c6" strokeWidth={line(1)} strokeDasharray={`${line(5)} ${line(4)}`} />
          </g>
          <path d={LAND} fill="none" stroke="#a6a6a6" strokeWidth={line(1)} strokeLinejoin="round" />
          {/* their land borders, drawing themselves */}
          {OUR_COUNTIES.flatMap((c) =>
            c.borders.map((d, i) => (
              <path
                key={`${c.name}-${i}`}
                d={d}
                pathLength="1"
                fill="none"
                stroke="#8a6236"
                strokeWidth={line(1.6)}
                strokeLinejoin="round"
                strokeLinecap="round"
                className="ar-line"
                style={{ "--d": `${(order[c.name] * STAGGER).toFixed(2)}s` }}
              />
            ))
          )}
        </g>

        {/* the counties and the ocean, named */}
        {OUR_COUNTIES.map((c) => {
          const [x, y] = px(toMiles(...NAMES[c.name]));
          return (
            <text
              key={c.name}
              x={x}
              y={y}
              textAnchor="middle"
              className={`ar-fade font-display font-semibold transition-[fill] duration-300 ${small ? "text-[11.5px]" : "text-[13.5px]"} ${county === c.name ? "fill-bark" : "fill-oak-deep"}`}
              style={{ "--d": `${(0.85 + order[c.name] * STAGGER).toFixed(2)}s`, ...halo }}
              strokeWidth="4"
            >
              {c.name} County
            </text>
          );
        })}
        {(() => {
          const [x, y] = px(toMiles(...OCEAN));
          return (
            <text x={x} y={y} textAnchor="middle" className="ar-fade fill-[#8f8f8f] font-sans text-[14px] italic" style={{ "--d": "0.6s" }}>
              Pacific Ocean
            </text>
          );
        })()}

        {/* the towns */}
        {AREA_PLACES.map((p) => {
          const [x, y] = px(p.xy);
          // its name, unless its tag says it
          const l = p.label && (!small || p.small) && shown?.slug !== p.slug ? LABEL[p.label] : null;
          return (
            <g key={p.slug} className="ar-dot" style={{ "--d": `${DOT_AT[p.slug].toFixed(2)}s` }}>
              <circle cx={x} cy={y} r="3.6" fill="#2a211b" stroke="#ffffff" strokeWidth="1.5" />
              {l && (
                <text x={x + l.dx} y={y + l.dy} textAnchor={l.anchor} className="fill-ink font-sans text-[12.5px]" style={halo} strokeWidth="3.5">
                  {p.name}
                </text>
              )}
            </g>
          );
        })}

        {/* the one being shown */}
        {to && (
          <g key={`${shown.name}-${shown.zip ?? ""}`} className="ar-measure">
            <circle cx={to.x} cy={to.y} r="7" fill="#4b3c30" stroke="#cba571" strokeWidth="2.5" />
          </g>
        )}
      </svg>

      {to && (
        <div className="absolute" style={{ left: to.x, top: to.y }}>
          <span
            key={`${shown.name}-${shown.zip ?? ""}`}
            className={`ar-tag absolute whitespace-nowrap ${to.y > h / 2 ? "bottom-3" : "top-3"} rounded-full bg-bark px-3 py-1.5 text-[13px] leading-none text-cream shadow-[0_10px_24px_-12px_rgb(42_33_27/0.8)] ${
              to.x > w - 140 ? "right-0 translate-x-3" : to.x < 140 ? "left-0 -translate-x-3" : "left-0 -translate-x-1/2"
            }`}
          >
            {shown.name}
            {shown.zip && <span className="ml-1.5 tabular-nums text-oak">{shown.zip}</span>}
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
  const [hover, setHover] = useState(null); // a town
  const [picked, setPicked] = useState(null); // a town
  const [pointed, setPointed] = useState(null); // a county, from its row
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
    table.current ??= import("@/data/zips");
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
    const hit = data.ZIPS[z];
    if (!hit) return setResult({ kind: "unknown", zip: z });
    const county = data.ZIP_COUNTIES[hit[3]];
    const ours = SERVICE_COUNTIES.includes(county);
    setResult({
      kind: ours ? "in" : hit[4] ? "edge" : "out",
      zip: z,
      place: { name: data.ZIP_TOWNS[hit[2]], zip: z, xy: [hit[0], hit[1]], county },
    });
  };

  const shown = hover ?? picked ?? result?.place ?? null;
  const county = pointed ?? shown?.county ?? null;
  const phone = phoneHref() && (
    <a href={phoneHref()} className="pointer-events-auto whitespace-nowrap font-medium text-ink underline decoration-oak decoration-2 underline-offset-4 hover:text-bark">
      {phoneDisplay()}
    </a>
  );
  const facts = [
    { Icon: HiOutlineHome, text: "The in-home measure is free anywhere in the three counties." },
    { Icon: HiOutlineTruck, text: "We deliver and install everything we build." },
    phone && { Icon: HiOutlinePhone, text: <>Just outside them? Call {phone} and ask.</> },
  ].filter(Boolean);

  return (
    <section ref={section} id="areas" data-play={play ?? undefined} className={`areas bg-stone ${EDGE} ${SECTION}`} aria-labelledby="areas-title">
      <div className={WRAP}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 1080:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] 1080:items-end 1080:gap-16">
          <h2
            id="areas-title"
            className="pointer-events-none max-w-[13em] scroll-mt-28 text-balance font-display text-[34px] font-normal leading-[1.05] tracking-[-0.025em] text-ink [overflow-wrap:break-word] 700:text-[46px] 1440:text-[54px]"
          >
            Serving Los Angeles, Ventura and Orange counties
          </h2>
          <p className="pointer-events-none max-w-[30em] text-pretty text-[17px] leading-relaxed text-muted 700:text-[18px] 1080:mb-1.5">
            We come to measure, then build and install, in homes across all three counties. Type your ZIP code to see where yours is.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 [grid-template-areas:'zip'_'map'_'places'] 700:mt-12 1080:grid-cols-[minmax(0,7.4fr)_minmax(0,4.6fr)] 1080:gap-x-8 1080:gap-y-12 1080:[grid-template-areas:'map_zip'_'places_places'] 1440:gap-x-10">
          {/* the map */}
          <div className="[grid-area:map]">
            <div
              data-map
              className="relative h-[clamp(300px,92vw,470px)] overflow-hidden rounded-[28px] border border-line bg-[#f8f8f8] 550:h-[480px] 700:h-[540px] 1080:h-[clamp(560px,calc(74*var(--svh)),700px)]"
            >
              <AreaMap shown={shown} county={county} />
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
          <div className="flex flex-col rounded-[24px] bg-paper p-5 [grid-area:zip] 550:p-6 1080:mb-[30px] 1440:p-7">
            <h3 className="pointer-events-none font-display text-[20px] font-medium leading-tight tracking-[-0.015em] text-ink 700:text-[22px]">Is your home in our area?</h3>
            <p className="pointer-events-none mt-1.5 text-[15.5px] leading-relaxed text-muted">Type your ZIP code and we&apos;ll find it on the map.</p>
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
                className="h-12 min-w-0 flex-1 rounded-full border border-line bg-stone/60 px-5 text-[16px] tabular-nums text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted/80 hover:border-bark/30 focus:border-bark focus-visible:ring-4 focus-visible:ring-oak/45"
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

            {/* the counties, each lit on the map when pointed at (from 1080px:
                under it the towns' headings say them; on a short screen, not
                beside a result) */}
            <div className={`mt-8 max-1080:hidden 1080:my-auto 1080:py-6 ${result ? "1080:short:hidden" : ""}`}>
              <p className="pointer-events-none font-display text-[13px] font-semibold text-oak-deep">The counties we work in</p>
              <ul className="mt-3 border-t border-ink/10">
                {SERVICE_COUNTIES.map((c) => {
                  const on = county === c;
                  return (
                    <li key={c} className="border-b border-ink/10">
                      <button
                        type="button"
                        onMouseEnter={() => setPointed(c)}
                        onMouseLeave={() => setPointed(null)}
                        onFocus={() => setPointed(c)}
                        onBlur={() => setPointed(null)}
                        className="group flex w-full items-center gap-3.5 py-3 text-left outline-none focus-visible:ring-4 focus-visible:ring-oak/45 1440:py-3.5"
                      >
                        <span
                          className={`pointer-events-none h-3 w-3 shrink-0 rounded-full border-2 transition-colors duration-300 ${on ? "border-oak bg-oak" : "border-oak-deep/50 bg-transparent"}`}
                          aria-hidden="true"
                        />
                        <span
                          className={`pointer-events-none font-display text-[26px] font-medium leading-tight tracking-[-0.02em] transition-colors duration-300 1440:text-[30px] ${on ? "text-bark" : "text-ink"}`}
                        >
                          {c} <span className="text-muted">County</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <ul className="pointer-events-none mt-6 grid gap-3.5 border-t border-ink/10 pt-5 text-[15px] leading-snug text-muted 1080:mt-0">
              {facts.map(({ Icon, text }, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-stone text-bark">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* the towns, by county */}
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
                          className={`inline-flex h-9 items-center rounded-full border px-3.5 text-[14.5px] outline-none transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-oak/45 ${
                            on ? "border-bark bg-bark text-cream" : "border-line bg-paper text-ink hover:border-bark/35"
                          }`}
                        >
                          <span className="pointer-events-none">{p.name}</span>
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
      <strong className="font-semibold text-ink">{place.name}</strong> ({place.zip}) is in {place.county ? `${place.county} County` : "California"}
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
          <span>{where}. You&apos;re in our area.</span>
        </p>
        <PillButton size="sm" look="bark" onClick={onQuote} aria-haspopup="dialog" className="mt-4">
          Get my free quote
        </PillButton>
      </div>
    );
  if (kind === "edge")
    return (
      <p className={text}>
        {where}, just past the counties we work in. Call us at {phone} and we&apos;ll tell you if we can come.
      </p>
    );
  if (kind === "out") return <p className={text}>{where}, outside the counties we work in.</p>;
  if (kind === "state") return <p className={text}>That ZIP code isn&apos;t in California. We work in {COUNTIES_TEXT}.</p>;
  if (kind === "unknown")
    return (
      <p className={text}>
        We couldn&apos;t find {result.zip} near us. If it&apos;s in Southern California, call us at {phone} and we&apos;ll tell you.
      </p>
    );
  if (kind === "error") return <p className={text}>That didn&apos;t load. Check your connection and try again.</p>;
  return <p className={text}>A ZIP code has five digits.</p>;
}
