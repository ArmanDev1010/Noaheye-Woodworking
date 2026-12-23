"use client";

import { useEffect, useRef, useState } from "react";
import { HiXMark } from "react-icons/hi2";

const EXIT_MS = 240;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

// The site's dialog: a sheet from the bottom on a phone (like the
// designer's own sheets), a card in the middle from 550px. Focus goes in,
// stays in (Tab) and goes back where it was; Escape and the dimmed page
// close it. It doesn't lock the page's scroll: on the site RequestContext
// does (one lock, LeTara's rule), and the planner's page doesn't scroll.
// `side` (the shop's bag, as stores have it): from 550px a panel the
// window's height at its right, coming in from the side; its body is a
// column, so what's at its foot can stay there (sticky).
const SIZES = { md: "max-w-[680px]", lg: "max-w-[880px]", xl: "max-w-[1120px]", side: "max-w-[640px] 550:h-full 550:max-w-[440px] 1080:max-w-[470px]" };

export default function Dialog({ open, onClose, labelId, children, size = "md" }) {
  const [mounted, setMounted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // open and close, with a moment for the closing fade
  useEffect(() => {
    if (open) {
      setMounted(true);
      setLeaving(false);
      return;
    }
    if (!mounted) return;
    setLeaving(true);
    const id = setTimeout(() => {
      setMounted(false);
      setLeaving(false);
    }, EXIT_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const panel = panelRef.current;
    const previous = document.activeElement;
    panel?.focus({ preventScroll: true });
    const onKey = (event) => {
      if (event.key === "Escape") closeRef.current();
      if (event.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [mounted]);

  // A finger moves only what can scroll inside the dialog, never the page
  // behind it (LeTara's fix for iPhones with the keyboard up).
  useEffect(() => {
    if (!mounted) return;
    let lastY = 0;
    const scrolls = (node, dy) => {
      for (; node && node !== document.body; node = node.parentElement) {
        if (node.scrollHeight <= node.clientHeight + 1) continue;
        const { overflowY } = getComputedStyle(node);
        if (overflowY !== "auto" && overflowY !== "scroll") continue;
        if (dy > 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
        if (node === bodyRef.current) return false;
      }
      return false;
    };
    const onStart = (event) => {
      lastY = event.touches[0].clientY;
    };
    const onMove = (event) => {
      if (event.touches.length > 1) return;
      const y = event.touches[0].clientY;
      const inside = panelRef.current?.contains(event.target);
      if (!inside || !scrolls(event.target, y - lastY)) event.preventDefault();
      lastY = y;
    };
    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
    };
  }, [mounted]);

  if (!mounted) return null;
  const side = size === "side";

  return (
    <div className="fixed inset-0 z-[200]" data-state={leaving ? "closing" : "open"}>
      {/* the dimmed page reaches a screen past the top and the bottom (an
          iPhone's see-through keyboard showed the page undimmed: LeTara) */}
      <div aria-hidden="true" onClick={onClose} className="dialog-backdrop fixed inset-x-0 -bottom-[100vh] -top-[100vh] bg-ink/60 backdrop-blur-[3px]" />
      <div className={`pointer-events-none relative flex h-full items-end justify-center ${side ? "550:justify-end 550:p-2.5 900:p-3" : "550:items-center 550:p-4 900:p-6"}`}>
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelId}
          tabIndex={-1}
          data-side={side ? "" : undefined}
          className={`dialog-panel pointer-events-auto relative flex max-h-[calc(100%-12px)] w-full flex-col overflow-hidden rounded-t-[22px] bg-paper text-ink shadow-[0_40px_120px_-30px_rgb(42_33_27/0.7)] outline-none 550:max-h-full 550:rounded-[26px] ${SIZES[size]}`}
        >
          <div ref={bodyRef} className={`min-h-0 overflow-y-auto overscroll-contain ${side ? "flex flex-1 flex-col" : ""}`}>
            {children}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 grid h-11 w-11 place-items-center z-20 rounded-full border border-bark/15 bg-paper/90 text-ink backdrop-blur transition-colors hover:border-bark hover:bg-bark hover:text-cream 550:right-4 550:top-4"
          >
            <HiXMark className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
