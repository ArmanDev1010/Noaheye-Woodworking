"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { PiArrowLeftBold, PiArrowRightBold, PiXBold } from "react-icons/pi";

// A job's photos. From 700px in rows that each keep every photo whole: a
// row's photos share one height and fill the width together, never taller
// than 78% of the window (a landscape photo alone fills the width,
// trimmed); on a phone one under the other. A photo opens full size (the
// viewer: arrows, a swipe, Escape).

const TARGET = 2.4; // a row's photos' widths over their height, about
const MOST = 3; // photos a row

// rows that come closest to TARGET; a tie puts fewer in the first, so the
// cover gets a row of its own when it can
function rowsOf(photos) {
  const a = photos.map((p) => p.w / p.h);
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
    rows.push(photos.slice(at, at + k).map((p, j) => ({ ...p, index: at + j })));
    at += k;
  }
  return rows;
}

export default function ProjectPhotos({ photos, title }) {
  const [open, setOpen] = useState(null);
  const rows = rowsOf(photos);
  const opener = useRef(null);

  return (
    <>
      <div className="flex flex-col gap-3 700:gap-4">
        {rows.map((row, r) => {
          const sum = row.reduce((s, p) => s + p.w / p.h, 0);
          // a landscape photo alone in its row fills the width, trimmed top
          // and bottom past 78% of the window; any other row stops short
          // of that height
          const wide = row.length === 1 && sum > 1;
          return (
            <div
              key={r}
              className={`flex flex-col gap-3 700:flex-row 700:gap-4 ${wide ? "" : "700:max-w-[var(--most)]"}`}
              style={wide ? undefined : { "--most": `calc(78 * var(--svh) * ${sum.toFixed(4)} + ${(row.length - 1) * 16}px)` }}
            >
              {row.map((p) => (
                <button
                  key={p.src}
                  type="button"
                  onClick={(e) => {
                    opener.current = e.currentTarget;
                    setOpen(p.index);
                  }}
                  className={`group relative block min-w-0 cursor-zoom-in overflow-hidden rounded-[18px] bg-sand outline-none focus-visible:ring-4 focus-visible:ring-oak/45 700:[flex:var(--a)_1_0%] ${wide ? "700:max-h-[calc(78*var(--svh))]" : ""}`}
                  style={{ aspectRatio: `${p.w} / ${p.h}`, "--a": (p.w / p.h).toFixed(4) }}
                >
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    priority={p.index === 0}
                    sizes={`(min-width: 700px) ${Math.round(((p.w / p.h) / sum) * 96)}vw, 100vw`}
                    className="object-cover"
                  />
                  <span className="sr-only">, see it full size</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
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
    </>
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
