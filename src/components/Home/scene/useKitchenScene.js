"use client";

import { useEffect } from "react";
import { PHOTO, PHOTO_AT, STEP_BOUNDS, cover, drawLines, drawScene, photoAt, zoomAt } from "./scene";

// How long it plays as the page opens (s), as LeTara's and Vista's heroes
// do; Reduce Motion plays it slower (calmer, never skipped).
const PLAY = 4.6;
const CALM_PLAY = 6.5;

// The most canvas pixels (device px) per canvas, as LeTara's and HB Links':
// a big screen draws at a lower density rather than a slower frame rate.
// Phones and tablets at no more than 1.5 canvas px per CSS px.
const PIXEL_BUDGET = 2_400_000;
const LITE_QUERY = "(hover: none) and (pointer: coarse)";
const LITE_DPR = 1.5;
const CALM_QUERY = "(prefers-reduced-motion: reduce)";
// a phone held sideways: too short to watch it; the photo, at once
const STILL_QUERY = "(max-height: 500px) and (orientation: landscape)";
// the picture drifts down a little as the hero scrolls away
const PARALLAX = 0.16;

// Plays the hero's scene (scene.js) once as the page opens, only while the
// hero is on screen: the kitchen made on one canvas, the lines on the
// other, then the photo under them coming through as the kitchen canvas
// fades. If the photo hasn't loaded by then, it holds there, built and lit.
// After that nothing draws: the photo stays, and scrolling only moves it.
// It moves the steps' caption along too ([data-steps]: each step's
// `data-on` and its line's fill, --k).
export function useKitchenScene({ sectionRef, zoomRef, photoRef, renderRef, linesRef }) {
  useEffect(() => {
    const calmQ = matchMedia(CALM_QUERY);
    const stillQ = matchMedia(STILL_QUERY);
    let played = 0; // kept if it restarts (Reduce Motion switched, a phone turned)
    let stop = () => {};
    const sync = () => {
      stop();
      stop = play({
        section: sectionRef.current,
        zoom: zoomRef.current,
        photo: photoRef.current,
        render: renderRef.current,
        lines: linesRef.current,
        calm: calmQ.matches,
        still: stillQ.matches,
        played: { get: () => played, set: (v) => (played = v) },
      });
    };
    sync();
    calmQ.addEventListener("change", sync);
    stillQ.addEventListener("change", sync);
    return () => {
      calmQ.removeEventListener("change", sync);
      stillQ.removeEventListener("change", sync);
      stop();
    };
  }, [sectionRef, zoomRef, photoRef, renderRef, linesRef]);
}

function play({ section, zoom, photo, render, lines, calm, still, played }) {
  const rctx = render.getContext("2d");
  const lctx = lines.getContext("2d");
  const lite = matchMedia(LITE_QUERY).matches;
  const duration = calm ? CALM_PLAY : PLAY;
  const fonts = { display: fontOf("--font-montserrat", "system-ui, sans-serif") };
  const steps = [...section.querySelectorAll("[data-steps] > li")];
  if (still) played.set(1);

  let size = null; // { width, height, dpr, place }
  let ready = photo.complete && photo.naturalWidth > 0;
  let drift = 0;
  let raf = 0;
  let last = 0;
  let stopped = false;

  const inView = () => {
    const { top, bottom } = section.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  };
  const done = () => played.get() >= 1;

  const place = () => {
    const t = played.get();
    zoom.style.transform = `translate3d(0, ${drift.toFixed(1)}px, 0) scale(${zoomAt(t, calm).toFixed(4)})`;
  };

  const draw = () => {
    if (!size) return;
    const t = played.get();
    const k = photoAt(t);
    const options = { width: size.width, height: size.height, t, place: size.place, calm, fonts };
    if (k < 1) {
      rctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      drawScene(rctx, options);
    }
    render.style.opacity = String(1 - k);
    lctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
    drawLines(lctx, options);
    // the photo waits under the kitchen from its first frame
    photo.style.opacity = "1";
    place();
    showSteps(t);
    if (done()) finish();
  };

  const showSteps = (t) =>
    steps.forEach((li, i) => {
      const n = i % (STEP_BOUNDS.length - 1);
      const f = Math.min(1, Math.max(0, (t - STEP_BOUNDS[n]) / (STEP_BOUNDS[n + 1] - STEP_BOUNDS[n])));
      li.style.setProperty("--k", f.toFixed(3));
      li.toggleAttribute("data-on", t >= STEP_BOUNDS[n]);
    });

  // over: the photo alone, every step on, and the canvases let go of their
  // pixels
  const finish = () => {
    size = null;
    photo.style.opacity = "1";
    render.style.opacity = "0";
    for (const c of [render, lines]) c.width = c.height = 1;
    showSteps(1);
    place();
  };

  const tick = () => {
    raf = 0;
    if (stopped || !inView()) return;
    const now = performance.now();
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    let t = Math.min(1, played.get() + dt / duration);
    if (!ready && t > PHOTO_AT) t = PHOTO_AT;
    played.set(t);
    draw();
    if (!done() && (ready || t < PHOTO_AT)) raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (raf || stopped || done()) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  // the canvases no denser than the screen (within PIXEL_BUDGET), and the
  // photo's crop measured so the kitchen is drawn on it
  const resize = () => {
    const width = zoom.clientWidth;
    const height = zoom.clientHeight;
    if (!width || !height) return;
    const fit = cover(width, height);
    photo.style.objectPosition = fit.position;
    zoom.style.transformOrigin = `${(fit.x + PHOTO.focus[0] * fit.s).toFixed(1)}px ${(fit.y + PHOTO.focus[1] * fit.s).toFixed(1)}px`;
    if (done()) return finish();
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? LITE_DPR : 2, Math.sqrt(PIXEL_BUDGET / (width * height)));
    for (const c of [render, lines]) {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
    }
    size = { width, height, dpr, place: fit };
    draw();
  };

  const onLoad = () => {
    ready = true;
    kick();
  };
  const onScroll = () => {
    if (calm || !inView()) return;
    drift = Math.max(0, -section.getBoundingClientRect().top) * PARALLAX;
    place();
    kick();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(zoom);
  document.fonts?.ready.then(() => !stopped && !done() && resize());
  photo.addEventListener("load", onLoad);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  kick();

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    photo.removeEventListener("load", onLoad);
    window.removeEventListener("scroll", onScroll);
  };
}

function fontOf(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value ? `${value}, ${fallback}` : fallback;
}
