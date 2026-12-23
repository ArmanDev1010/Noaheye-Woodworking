"use client";

import { useEffect, useRef, useState } from "react";
import BuildStage from "@/components/Start/BuildStage";
import { sceneOf } from "@/components/Start/model/rooms";
import { createStage } from "@/components/Start/model/stage";

// The room the questions build, in 3D (12-16, the user: a room seen from a
// corner, cut away on its slab of floor, "as you select the options the
// kitchen changes accordingly… and its like spinning like we did for Vista
// form"). The scene comes from model/rooms, the drawing and its motion from
// model/stage (WebGL). It turns slowly back and forth on its own and a
// sideways drag turns it; it rests while it's out of view. `shot` moves the
// camera in on the doors ("door") or a run of them ("wood"); `pad` keeps the
// model clear of what lies over its frame (px). Where WebGL isn't there, the
// old drawing (Start/BuildStage) stands in.
//
// The shop's pieces used it till 12-23 (photos since): `scene` a scene made
// elsewhere, redrawn when `sceneKey` changes, `view` how it's looked
// at (model/stage), `fallback` what stands in without WebGL. `still`: the
// room there at once, not built (12-24: the picture of "Cabinets for a
// room", seen again).
export default function RoomModel({ still = false, room = null, style = null, finish = null, scene = null, sceneKey = "", view = null, fallback = null, shot = null, pad = null, uid = "room", className = "" }) {
  const canvas = useRef(null);
  const stage = useRef(null);
  const first = useRef(true);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(0);
  // a fresh canvas when the browser takes the drawing's context away (12-18)
  const [gen, setGen] = useState(0);
  const given = useRef({ scene, view });
  given.current = { scene, view };

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = Math.min(window.screen.width, window.screen.height) < 700;
    let s = null;
    try {
      s = createStage(el, { calm, small, view: given.current.view ?? undefined });
    } catch (e) {
      console.warn("RoomModel:", e);
    }
    if (!s) {
      setFailed(true);
      return;
    }
    stage.current = s;
    first.current = true;
    setReady((n) => n + 1);

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(el.clientWidth * dpr));
      const h = Math.max(1, Math.round(el.clientHeight * dpr));
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);

    let seen = false;
    const sync = () => (seen && !document.hidden ? s.start() : s.stop());
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);

    // the browser can take a WebGL context back (a tab away for long, the
    // computer asleep, too many 3D views on a page): the room is made again
    // on a fresh canvas (twice at most; then the drawing stands in)
    let again = 0;
    const lost = (e) => {
      e.preventDefault();
      s.stop();
      clearTimeout(again);
      again = setTimeout(() => (gen < 2 ? setGen((g) => g + 1) : setFailed(true)), 250);
    };
    el.addEventListener("webglcontextlost", lost);
    return () => {
      ro.disconnect();
      io.disconnect();
      clearTimeout(again);
      el.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", sync);
      s.destroy();
      stage.current = null;
      // its context let go once the canvas has really left the page, so
      // they don't pile up as the dialog opens and closes (the oldest one
      // on a page is lost past a browser's limit: it was the homepage's
      // planner, 12-18); React's second mount in development keeps it
      setTimeout(() => {
        if (el.isConnected) return;
        try {
          el.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {}
      }, 0);
    };
  }, [gen]);

  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    s.set(given.current.scene ?? sceneOf({ room, style, finish }), { first: first.current, instant: still && first.current });
    first.current = false;
  }, [room, style, finish, sceneKey, ready, still]);

  useEffect(() => {
    stage.current?.focus(shot);
  }, [shot, ready]);

  const padKey = pad ? `${pad.t ?? 0},${pad.r ?? 0},${pad.b ?? 0},${pad.l ?? 0}` : "";
  useEffect(() => {
    const [t, r, b, l] = padKey ? padKey.split(",").map(Number) : [0, 0, 0, 0];
    stage.current?.setPad({ t, r, b, l });
  }, [padKey, ready]);

  if (failed && fallback) return fallback;
  if (failed)
    return (
      <div className={`pointer-events-none ${className}`}>
        <BuildStage room={room} style={style} finish={finish} uid={uid} className="h-full w-full p-[6%]" />
      </div>
    );

  return <canvas key={gen} ref={canvas} aria-hidden="true" className={`block cursor-grab touch-pan-y select-none active:cursor-grabbing ${className}`} />;
}
