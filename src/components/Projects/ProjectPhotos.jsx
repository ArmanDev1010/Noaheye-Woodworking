"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { PiArrowLeftBold, PiArrowRightBold, PiArrowsOutSimpleBold, PiCaretRight, PiXBold } from "react-icons/pi";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { heroPlan } from "@/components/Projects/heroPlan";

// A job's photos on its page (12-10, the user: "the individual project pages
// to have heroes… some images they are 9:16 and cant be hero images"):
//   PhotosProvider  the full-size viewer (arrows, a swipe, Escape), for any
//                   photo on the page
//   ProjectHero     the top: its first photos filling a dark band (which
//                   ones: heroPlan), coming up one after another as the
//                   page opens, the name over them; a photo too tall or too
//                   wide for the band is shown whole in a frame over a
//                   blurred copy of itself
//   ProjectPhotos   the photos the top didn't show: from 700px in rows that
//                   keep every photo whole (a row's photos share a height
//                   and fill the width together, never taller than 78% of
//                   the window; a landscape photo alone fills the width,
//                   trimmed); on a phone one under the other

const Show = createContext(() => {});

export function PhotosProvider({ photos, title, children }) {
  const [open, setOpen] = useState(null);
  const opener = useRef(null);
  const show = useCallback((index, from) => {
    opener.current = from ?? null;
    setOpen(index);
  }, []);
  return (
    <Show.Provider value={show}>
      {children}
      {open !== null && (
        <Viewer
          photos={photos}
          index={open}
          title={title}
          onIndex={setOpen}
          onClose={() => {
            setOpen(null);
            opener.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </Show.Provider>
  );
}

export function ProjectHero({ title, where, photos, crumbs }) {
  const show = useContext(Show);
  const plan = heroPlan(photos);
  const n = Math.max(plan.wide.k, plan.phone.k);
  const wideSum = photos.slice(0, plan.wide.k).reduce((t, p) => t + p.w / p.h, 0);
  const many = photos.length;

  return (
    <section className="relative overflow-hidden bg-[#100c09] text-cream" aria-labelledby="project-title">
      <div className="relative h-[clamp(520px,calc(80*var(--svh)),720px)] 700:h-[clamp(460px,62vw,calc(86*var(--svh)))] 1080:h-[clamp(560px,calc(86*var(--svh)),900px)]">
        {/* the photos filling the band */}
        <div className="absolute inset-0 flex flex-col gap-1 700:flex-row 700:gap-1.5">
          {photos.slice(0, n).map((p, i) => {
            const a = p.w / p.h;
            const hide = `${i >= plan.phone.k || plan.phone.framed ? "max-700:hidden" : ""} ${i >= plan.wide.k || plan.wide.framed ? "700:hidden" : ""}`;
            return (
              <button
                key={p.src}
                type="button"
                onClick={(e) => show(i, e.currentTarget)}
                className={`shot-in relative min-h-0 min-w-0 cursor-zoom-in overflow-hidden outline-none [flex:var(--col)_1_0%] focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-oak/60 700:[flex:var(--row)_1_0%] ${hide}`}
                style={{ "--row": a.toFixed(4), "--col": (1 / a).toFixed(4), "--i": i }}
              >
                <span className="shot-settle absolute inset-0 block">
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    priority={i === 0}
                    sizes={i < plan.wide.k ? `(min-width: 700px) ${Math.ceil((a / wideSum) * 100)}vw, 100vw` : "100vw"}
                    className="object-cover"
                  />
                </span>
                <span className="sr-only">, see it full size</span>
              </button>
            );
          })}
        </div>

        {/* the cover whole, framed, where it can't fill the band */}
        {plan.wide.framed && <Framed photo={photos[0]} wide onShow={show} />}
        {plan.phone.framed && <Framed photo={photos[0]} onShow={show} />}

        {/* the shade the words stand on */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(16_12_9/0.94)_0%,rgb(16_12_9/0.7)_24%,rgb(16_12_9/0.2)_52%,rgb(16_12_9/0)_64%),linear-gradient(to_bottom,rgb(16_12_9/0.55)_0%,rgb(16_12_9/0)_20%)] 1080:bg-[linear-gradient(to_top,rgb(16_12_9/0.92)_0%,rgb(16_12_9/0.55)_26%,rgb(16_12_9/0)_56%),linear-gradient(to_bottom,rgb(16_12_9/0.55)_0%,rgb(16_12_9/0)_20%),linear-gradient(to_right,rgb(16_12_9/0.55)_0%,rgb(16_12_9/0)_55%)]"
        />

        <div className={`pointer-events-none absolute inset-x-0 bottom-0 ${EDGE} pb-7 700:pb-11 1440:pb-14`}>
          <div className={`${WRAP} ${plan.wide.framed ? "700:pr-[50%]" : ""}`}>
            <nav aria-label="Breadcrumb" className="hero-rise pointer-events-auto" style={{ "--d": "450ms" }}>
              <ol className="flex flex-wrap items-center gap-1.5 font-display text-[13.5px] font-semibold text-cream/70">
                {crumbs.map((c, i) => (
                  <li key={c.href} className="flex items-center gap-1.5">
                    {i > 0 && <PiCaretRight className="h-3.5 w-3.5 text-cream/45" aria-hidden="true" />}
                    <Link href={c.href} className="rounded-sm transition-colors hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
            <h1
              id="project-title"
              className="mt-3 max-w-[13em] text-balance font-display text-[42px] font-light leading-[1] tracking-[-0.03em] 400:text-[46px] 700:mt-4 700:text-[64px] 1080:text-[80px] 1440:text-[96px]"
            >
              <span className="hero-mask">
                <span className="hero-line" style={{ "--d": "550ms" }}>
                  {title}
                </span>
              </span>
            </h1>
            <div className="hero-rise mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 700:mt-5" style={{ "--d": "800ms" }}>
              {where && <p className="font-display text-[15px] font-semibold text-oak 700:text-[16px]">{where}</p>}
              <button
                type="button"
                onClick={(e) => show(0, e.currentTarget)}
                className="pointer-events-auto group inline-flex h-11 items-center gap-3 rounded-full border border-cream/35 pl-4 pr-1.5 font-display text-[12.5px] font-semibold uppercase tracking-[0.1em] text-cream transition-colors hover:border-cream hover:bg-cream/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45"
              >
                {many === 1 ? "See the photo" : `See all ${many} photos`}
                <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-cream text-ink transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-110">
                  <PiArrowsOutSimpleBold className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// the cover at its own shape: on the right of a wide band (too tall for
// it), at the top of a phone's (too wide), over a blurred copy of itself
function Framed({ photo, wide = false, onShow }) {
  const a = photo.w / photo.h;
  return (
    <div className={`absolute inset-0 ${wide ? "max-700:hidden" : "700:hidden"}`}>
      <Image src={photo.src} alt="" aria-hidden="true" fill sizes="20vw" className="scale-125 object-cover opacity-60 blur-2xl saturate-[0.85]" />
      <div className={`absolute ${EDGE} ${wide ? "inset-x-0 bottom-10 top-[96px] 1080:top-[112px]" : "inset-x-0 top-[84px]"}`}>
        <div className={`${WRAP} flex h-full ${wide ? "justify-end" : ""}`}>
          <button
            type="button"
            onClick={(e) => onShow(0, e.currentTarget)}
            className={`shot-in relative block cursor-zoom-in overflow-hidden rounded-[14px] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)] outline-none focus-visible:ring-4 focus-visible:ring-oak/60 700:rounded-[18px] ${wide ? "h-full max-w-[46%]" : "w-full"}`}
            style={{ aspectRatio: `${photo.w} / ${photo.h}`, "--i": 0 }}
          >
            <span className="shot-settle absolute inset-0 block">
              <Image src={photo.src} alt={photo.alt} fill priority sizes={wide ? `${Math.ceil(a * 50)}vw` : "100vw"} className="object-cover" />
            </span>
            <span className="sr-only">, see it full size</span>
          </button>
        </div>
      </div>
    </div>
  );
}

const TARGET = 2.4; // a row's photos' widths over their height, about
const MOST = 3; // photos a row

// rows that come closest to TARGET; a tie puts fewer in the first
function rowsOf(items) {
  const a = items.map((p) => p.w / p.h);
  const n = a.length;
  const best = Array(n + 1).fill(null);
  best[n] = { cost: 0, cut: [] };
  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    for (let k = 1; k <= MOST && i + k <= n; k++) {
      sum += a[i + k - 1];
      const rest = best[i + k];
      const cost = (sum - TARGET) ** 2 + rest.cost;
      if (!best[i] || cost < best[i].cost - 1e-9) best[i] = { cost, cut: [k, ...rest.cut] };
    }
  }
  const rows = [];
  let at = 0;
  for (const k of best[0].cut) {
    rows.push(items.slice(at, at + k));
    at += k;
  }
  return rows;
}

// the photos after the ones the top showed (which differ from a phone to
// a wider window: heroPlan)
export default function ProjectPhotos({ photos, className = "" }) {
  const show = useContext(Show);
  const plan = heroPlan(photos);
  const items = photos.map((p, index) => ({ ...p, index }));
  const wide = items.slice(plan.wide.k);
  const phone = items.slice(plan.phone.k);
  if (!wide.length && !phone.length) return null;

  const open = (p) => (e) => show(p.index, e.currentTarget);
  return (
    <div className={`${!wide.length ? "700:hidden" : ""} ${!phone.length ? "max-700:hidden" : ""} ${className}`}>
      {phone.length > 0 && (
        <div className="flex flex-col gap-3 700:hidden">
          {phone.map((p) => (
            <Shot key={p.src} p={p} onClick={open(p)} sizes="100vw" />
          ))}
        </div>
      )}
      {wide.length > 0 && (
        <div className="hidden flex-col gap-4 700:flex">
          {rowsOf(wide).map((row, r) => {
            const sum = row.reduce((s, p) => s + p.w / p.h, 0);
            // a landscape photo alone in its row fills the width, trimmed
            // past 78% of the window; any other row stops short of that
            const alone = row.length === 1 && sum > 1;
            return (
              <div
                key={r}
                className={`flex gap-4 ${alone ? "" : "max-w-[var(--most)]"}`}
                style={alone ? undefined : { "--most": `calc(78 * var(--svh) * ${sum.toFixed(4)} + ${(row.length - 1) * 16}px)` }}
              >
                {row.map((p) => (
                  <Shot
                    key={p.src}
                    p={p}
                    onClick={open(p)}
                    sizes={`${Math.ceil(((p.w / p.h) / sum) * 96)}vw`}
                    className={`[flex:var(--a)_1_0%] ${alone ? "max-h-[calc(78*var(--svh))]" : ""}`}
                  />
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Shot({ p, onClick, sizes, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative block min-w-0 cursor-zoom-in overflow-hidden rounded-[18px] bg-sand outline-none focus-visible:ring-4 focus-visible:ring-oak/45 ${className}`}
      style={{ aspectRatio: `${p.w} / ${p.h}`, "--a": (p.w / p.h).toFixed(4) }}
    >
      <Image
        src={p.src}
        alt={p.alt}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] motion-safe:group-hover:scale-[1.03]"
      />
      <span className="sr-only">, see it full size</span>
    </button>
  );
}

function Viewer({ photos, index, title, onIndex, onClose }) {
  const panel = useRef(null);
  const swipe = useRef(null);
  const n = photos.length;
  const go = useCallback((d) => onIndex((i) => (i + d + n) % n), [n, onIndex]);
  const photo = photos[index];

  useEffect(() => {
    const root = panel.current;
    root?.querySelector("[data-close]")?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && root) {
        const items = [...root.querySelectorAll("button")];
        const i = items.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [go, onClose]);

  return (
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label={`${title}: photos`}
      className="viewer-in fixed inset-0 z-[70] flex flex-col bg-[#100c09] text-cream"
      onPointerDown={(e) => {
        swipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s || n < 2) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4 700:h-[72px] 700:px-6">
        <p className="font-display text-[14px] font-semibold tabular-nums text-cream/80" aria-live="polite">
          {index + 1} / {n}
        </p>
        <button
          type="button"
          data-close
          onClick={onClose}
          className="grid h-11 w-11 place-items-center rounded-full bg-cream/10 transition-colors hover:bg-cream/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45"
          aria-label="Close"
        >
          <PiXBold className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="relative min-h-0 flex-1 touch-pan-y">
        <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" className="fade-in object-contain px-0 700:px-24" />
        {n > 1 && (
          <>
            <Arrow side="left" onClick={() => go(-1)} />
            <Arrow side="right" onClick={() => go(1)} />
          </>
        )}
      </div>
      <p className="mx-auto w-full max-w-[60em] shrink-0 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 text-center text-[14px] leading-snug text-cream/65 700:pb-6">
        {photo.alt}
      </p>
    </div>
  );
}

function Arrow({ side, onClick }) {
  const Icon = side === "left" ? PiArrowLeftBold : PiArrowRightBold;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-cream/10 transition-colors hover:bg-cream/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 700:grid ${
        side === "left" ? "left-5" : "right-5"
      }`}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
