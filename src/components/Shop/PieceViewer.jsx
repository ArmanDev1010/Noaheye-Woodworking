"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PiCaretLeftBold, PiCaretRightBold, PiXBold } from "react-icons/pi";
import { SampleTag } from "@/components/Shop/ShopCards";

// A piece's photos opened large (12-23, the user: "when I click on the image
// instead of seeing the other items with a different finish… the images
// which are related to current finish I am on… let the navbar go up… the
// background… a blurry/glassy background… put all of those images next to
// eachother", with a sketch of three side by side). Over the page, frosted
// (the page blurred under a light glass), the photos of the finish picked
// stand side by side, as large as the window lets all of them be at once;
// where they can't all fit (more of them, a phone) they keep a size that
// reads and the row slides sideways, snapping to each, the one tapped in
// the middle as it opens. The navbar goes up out of their way (the event
// noaheye:nav-away, Navbar) and comes back as they close it. Over them the
// piece and its finish, and Close; Escape, a click on the glass round them
// or Close shut it; the arrow keys, the wheel and the arrows at its sides
// (where the row runs past the window) move along it. It's put at the end
// of the page's body (a portal): inside the photos' sticky column its layer
// stayed under the choices beside it, which showed through.

export default function PieceViewer({ photos, index = 0, title, onClose }) {
  const root = useRef(null);
  const row = useRef(null);
  const [over, setOver] = useState({ left: false, right: false });
  const n = photos.length;
  const sum = photos.reduce((s, p) => s + (p.w && p.h ? p.w / p.h : 1), 0);

  // the navbar out of the way, the page held still, keys, focus
  useEffect(() => {
    const el = root.current;
    window.dispatchEvent(new CustomEvent("noaheye:nav-away", { detail: true }));
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el?.querySelector("[data-close]")?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(row.current, e.key === "ArrowRight" ? 1 : -1);
      } else if (e.key === "Tab" && el) {
        const items = [...el.querySelectorAll("button:not([disabled])")];
        const i = items.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1]?.focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      window.dispatchEvent(new CustomEvent("noaheye:nav-away", { detail: false }));
    };
  }, [onClose]);

  // the one tapped in the middle as it opens; whether the row runs past
  // the window at either end
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const read = () => setOver({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    const shot = el.querySelectorAll("[data-shot]")[index];
    if (shot && el.scrollWidth > el.clientWidth + 1) el.scrollLeft = shot.offsetLeft + shot.offsetWidth / 2 - el.clientWidth / 2;
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [index]);

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${title}: photos`}
      className="viewer-in fixed inset-0 z-[70] flex flex-col bg-white/45 text-ink backdrop-blur-2xl backdrop-saturate-150"
      style={{ "--n": n, "--sum": sum }}
      onClick={(e) => {
        // a click on the glass round the photos
        if (!e.target.closest("[data-shot], button")) onClose();
      }}
    >
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 pl-5 pr-3 700:h-[76px] 700:pl-8 700:pr-5 1080:pl-12 1080:pr-8">
        <p className="pointer-events-none min-w-0 truncate font-title text-[19px] font-[450] leading-tight tracking-[-0.005em] 700:text-[22px]">{title}</p>
        <button
          type="button"
          data-close
          onClick={onClose}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink shadow-[0_8px_22px_-12px_rgb(42_33_27/0.55)] transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45"
          aria-label="Close"
        >
          <PiXBold className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="pv-area relative min-h-0 flex-1">
        <div
          ref={row}
          className="pv-row no-scrollbar absolute inset-0 flex snap-x snap-mandatory items-center overflow-x-auto overscroll-x-contain"
          onWheel={(e) => {
            // a mouse's wheel moves along the row
            const el = row.current;
            if (!el || el.scrollWidth <= el.clientWidth + 1 || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
            el.scrollLeft += e.deltaY;
          }}
        >
          <ul className="mx-auto flex w-max items-center gap-[var(--pv-gap)] px-[var(--pv-pad)]" aria-label="Photos">
            {photos.map((ph, i) => (
              <li
                key={`${ph.src}${i}`}
                data-shot
                className="pv-in pv-shot relative shrink-0 snap-center overflow-hidden rounded-[6px] bg-studio shadow-[0_30px_60px_-34px_rgb(42_33_27/0.5)]"
                style={{ aspectRatio: ph.w && ph.h ? `${ph.w} / ${ph.h}` : "1 / 1", "--i": i }}
              >
                <Image src={ph.src} alt={ph.alt} fill sizes={n > 1 ? "(min-width: 1080px) 34vw, 86vw" : "(min-width: 700px) 70vw, 92vw"} priority={i === index} className="pointer-events-none object-cover" />
                {ph.sample && <SampleTag at="bottom-3 left-3" />}
              </li>
            ))}
          </ul>
        </div>
        <Side side="left" shown={over.left} onClick={() => step(row.current, -1)} />
        <Side side="right" shown={over.right} onClick={() => step(row.current, 1)} />
      </div>
      <div className="h-[max(20px,env(safe-area-inset-bottom))] shrink-0 700:h-10" aria-hidden="true" />
    </div>,
    document.body,
  );
}

// one photo along the row from the one nearest its middle
function step(el, d) {
  if (!el) return;
  const shots = [...el.querySelectorAll("[data-shot]")];
  if (!shots.length) return;
  const mid = el.scrollLeft + el.clientWidth / 2;
  const off = (s) => Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
  const at = shots.reduce((a, s, i) => (off(s) < off(shots[a]) ? i : a), 0);
  const s = shots[Math.max(0, Math.min(shots.length - 1, at + d))];
  el.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - el.clientWidth / 2, behavior: "smooth" });
}

function Side({ side, shown, onClick }) {
  const Icon = side === "left" ? PiCaretLeftBold : PiCaretRightBold;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!shown}
      aria-label={side === "left" ? "Previous photos" : "Next photos"}
      className={`absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-[0_8px_22px_-12px_rgb(42_33_27/0.6)] transition-opacity duration-200 hover:bg-paper focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 disabled:pointer-events-none disabled:opacity-0 700:grid ${
        side === "left" ? "left-4 1080:left-6" : "right-4 1080:right-6"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
