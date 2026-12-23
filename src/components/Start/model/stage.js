// The room model on its canvas (Start/RoomModel): the parts of the scene
// for the answers (model/rooms), animated as the answers change, turning
// slowly back and forth on their own (Vista's pergola turns the same way)
// and turned by a drag. New parts come in (dropped into place, doors slid
// on, small things popping up), parts that go shrink away, parts that stay
// move to their new size, and a new finish sweeps across the room. A camera
// can move in on a part and back out (the homepage's request, as HB Links'
// blueprint). Reduce Motion: a slower, shorter sway, parts growing in place.

import { MATS, basis, createRenderer, lookAt, mul, ortho } from "./gl";

const DEG = Math.PI / 180;
const MID = 45 * DEG; // the corner straight on
const SWAY = 22 * DEG;
const SWAY_CALM = 9 * DEG;
const PERIOD = 15; // s, back and forth
const PERIOD_CALM = 34;
const LIMIT = [6 * DEG, 84 * DEG]; // a drag stays in front of both walls
const PITCH = 31 * DEG;

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const easeIO = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const same3 = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-4;

// `view`: a single piece (the shop's, till 12-23) is seen from in front
// rather than from the corner: { mid, sway, swayCalm, limit, pitch, lift }
export function createStage(canvas, { calm = false, small = false, view: look = {} } = {}) {
  const { mid = MID, sway = SWAY, swayCalm = SWAY_CALM, limit = LIMIT, pitch = PITCH, lift = 6 } = look;
  const R = createRenderer(canvas, { shadowSize: small ? 1024 : 2048 });
  if (!R) return null;

  const live = new Map(); // id -> the part as drawn, and its animations
  let bounds = null; // { from, to, t0 }
  let slab = null;
  let focusPoints = null;
  const cam = { yaw: mid, phase: 0, dragging: false, lastDx: 0, a: 0, aTo: 0, k: 1, kTo: 1, at: null };
  let pad = { t: 0, r: 0, b: 0, l: 0 };
  let raf = 0;
  let running = false;
  let last = 0;
  let clock = 0; // s, advances only while running
  let moving = true; // something changed shape since the last shadow

  // `instant`: the parts there at once (a picture seen again: Start/KindPictures)
  function set(scene, { first = false, instant = false } = {}) {
    const now = clock;
    const leaving = [...live.values()].filter((p) => !scene.parts.some((q) => q.id === p.id));
    // what goes first, quickly, then what's new comes in
    const anyLeave = leaving.length > 0 && !first;
    leaving.forEach((p, i) => {
      if (!p.leave) p.leave = { t0: now + Math.min(i * 0.004, 0.25), dur: calm ? 0.3 : 0.32 };
    });
    // the first time, the floor and walls come up before the rest
    const later = first ? 0.4 : anyLeave ? 0.3 : 0;
    for (const q of scene.parts) {
      const rgb = rgbOf(q.color);
      const p = live.get(q.id);
      if (!p || p.leave) {
        // new (or coming back before it had gone)
        live.set(q.id, {
          id: q.id,
          shape: q.shape ?? "box",
          mat: MATS[q.mat] ?? 0,
          noShadow: !!q.noShadow,
          out: q.out ?? [0, 0, 1],
          from: { c: q.c, s: q.s },
          to: { c: q.c, s: q.s },
          tm: 0,
          rgbFrom: rgb,
          rgbTo: rgb,
          tc: 0,
          grow: calm && q.grow !== "none" ? "pop" : q.grow ?? "pop",
          appear: instant || (q.grow === "none" && !first) ? null : { t0: now + later + (q.order ?? 0) * (calm ? 0.7 : 1), dur: calm ? 0.5 : q.grow === "slide" ? 0.45 : 0.6 },
          leave: null,
          cur: null,
        });
        if (first && !instant && q.grow === "none") Object.assign(live.get(q.id), { grow: "up", appear: { t0: now, dur: calm ? 0.5 : 0.6 } });
        continue;
      }
      // there already: to its new place and size, its new color (a finish
      // sweeping along the room, from the corner out)
      const cur = baseOf(p, now);
      p.mat = MATS[q.mat] ?? 0;
      p.noShadow = !!q.noShadow;
      if (!same3(p.to.c, q.c) || !same3(p.to.s, q.s)) {
        p.from = { c: cur.c, s: cur.s };
        p.to = { c: q.c, s: q.s };
        p.tm = now + (anyLeave ? 0.15 : 0);
      }
      if (!same3(p.rgbTo, rgb)) {
        p.rgbFrom = cur.rgb;
        p.rgbTo = rgb;
        p.tc = now + ((q.c[0] + q.c[2]) / 520) * (calm ? 0.5 : 1);
      }
    }
    const b = scene.bounds;
    bounds = bounds ? { from: boundsAt(now), to: b, t0: now } : { from: b, to: b, t0: now };
    slab = scene.slab;
    focusPoints = scene.focus;
    moving = true;
  }

  function boundsAt(t) {
    if (!bounds) return null;
    const k = easeIO((t - bounds.t0) / 0.8);
    return bounds.from.map((v, i) => lerp(v, bounds.to[i], k));
  }

  // a part's place, size and color at time t, before it comes in or goes
  function baseOf(p, t) {
    const km = easeIO((t - p.tm) / 0.7);
    return { c: lerp3(p.from.c, p.to.c, km), s: lerp3(p.from.s, p.to.s, km), rgb: lerp3(p.rgbFrom, p.rgbTo, easeIO((t - p.tc) / 0.6)) };
  }

  // a part as drawn at time t: { c, s, rgb }, or null when it isn't showing
  function evalPart(p, t) {
    let { c, s, rgb } = baseOf(p, t);
    if (p.appear) {
      const a = ease((t - p.appear.t0) / p.appear.dur);
      if (a <= 0) return null;
      if (a < 1) {
        const foot = c[1] - s[1] / 2;
        if (p.grow === "up") {
          s = [s[0], s[1] * a, s[2]];
          c = [c[0], foot + s[1] / 2, c[2]];
        } else if (p.grow === "drop") {
          const b = 1 - a;
          c = [c[0], c[1] + b * b * 34, c[2]];
          s = [s[0], s[1] * (0.85 + 0.15 * a), s[2]];
        } else if (p.grow === "slide") {
          const d = (1 - a) * 9;
          c = [c[0] + p.out[0] * d, c[1] + p.out[1] * d, c[2] + p.out[2] * d];
          const k = 0.6 + 0.4 * a;
          s = [s[0] * (p.out[0] ? 1 : k), s[1] * k, s[2] * (p.out[2] ? 1 : k)];
        } else {
          s = s.map((v) => v * a);
          c = [c[0], foot + s[1] / 2, c[2]];
        }
      }
    }
    if (p.leave) {
      const l = 1 - ease((t - p.leave.t0) / p.leave.dur);
      if (l <= 0) return null;
      if (l < 1) {
        const foot = c[1] - s[1] / 2;
        s = s.map((v) => v * l);
        c = [c[0], foot + s[1] / 2, c[2]];
      }
    }
    return { c, s, rgb };
  }

  function settled(p, t) {
    const done = (t0, dur) => t >= t0 + dur;
    return (!p.appear || done(p.appear.t0, p.appear.dur)) && done(p.tm, 0.7) && !p.leave;
  }

  // ── the camera ────────────────────────────────────────────────────────
  function view(b) {
    const w = canvas.width;
    const h = canvas.height;
    const [x0, y0, z0, x1, y1, z1] = b;
    const centre = [(x0 + x1) / 2, (y0 + y1) / 2 - lift, (z0 + z1) / 2];
    // the model's size seen from anywhere in its sway, so it doesn't grow
    // and shrink as it turns
    let hw = 0;
    let hh = 0;
    const corners = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) corners.push([x, y, z]);
    for (const yaw of [mid - sway, mid, mid + sway, cam.yaw]) {
      const dir = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
      const { r, u } = basis(dir, [0, 0, 0]);
      for (const c of corners) {
        const d = [c[0] - centre[0], c[1] - centre[1], c[2] - centre[2]];
        hw = Math.max(hw, Math.abs(d[0] * r[0] + d[1] * r[1] + d[2] * r[2]));
        hh = Math.max(hh, Math.abs(d[0] * u[0] + d[1] * u[1] + d[2] * u[2]));
      }
    }
    const dpr = canvas.width / Math.max(1, canvas.clientWidth);
    const aw = Math.max(40, w - (pad.l + pad.r) * dpr);
    const ah = Math.max(40, h - (pad.t + pad.b) * dpr);
    let upp = Math.max((hw * 2) / aw, (hh * 2) / ah) * 1.04; // inches a pixel
    // the camera moving in on a point
    const a = cam.a;
    const k = lerp(1, cam.k, a);
    upp /= k;
    const at = cam.at ? lerp3(centre, cam.at, a) : centre;
    const dir = [Math.sin(cam.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(cam.yaw) * Math.cos(pitch)];
    const dist = 1200;
    const eye = [at[0] + dir[0] * dist, at[1] + dir[1] * dist, at[2] + dir[2] * dist];
    const dx = ((pad.l - pad.r) / 2) * dpr * (1 - a);
    const dy = ((pad.b - pad.t) / 2) * dpr * (1 - a);
    const P = ortho((-w / 2 - dx) * upp, (w / 2 - dx) * upp, (-h / 2 - dy) * upp, (h / 2 - dy) * upp, 1, dist * 2);
    return mul(P, lookAt(eye, at));
  }

  function frame(ms) {
    raf = 0;
    if (!running) return;
    const dt = last ? Math.min(0.1, (ms - last) / 1000) : 0;
    last = ms;
    clock += dt;
    const t = clock;

    // the sway, and a drag's turn settling back into it
    const amp = calm ? swayCalm : sway;
    if (!cam.dragging) {
      cam.phase += (dt / (calm ? PERIOD_CALM : PERIOD)) * Math.PI * 2;
      const target = mid + amp * Math.sin(cam.phase);
      cam.yaw += (target - cam.yaw) * (1 - Math.exp(-dt / 0.5));
    }
    // the camera's move in and out
    cam.a += (cam.aTo - cam.a) * (1 - Math.exp(-dt / (calm ? 0.45 : 0.28)));
    cam.k += (cam.kTo - cam.k) * (1 - Math.exp(-dt / 0.3));

    const b = boundsAt(t);
    const parts = [];
    let busy = false;
    for (const [id, p] of live) {
      const e = evalPart(p, t);
      if (!settled(p, t)) busy = true;
      if (p.leave && t >= p.leave.t0 + p.leave.dur) {
        live.delete(id);
        continue;
      }
      if (!e) continue;
      parts.push({ c: e.c, s: e.s, rgb: e.rgb, shape: p.shape, mat: p.mat, noShadow: p.noShadow });
    }
    const reshadow = moving || busy;
    moving = busy;
    R.render({ parts, view: view(b), bounds: b, slab, reshadow });
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  // a drag turns it (sideways only: up and down still scroll the page)
  let drag = null;
  const down = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: cam.yaw, on: false };
  };
  const move = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) {
        drag = null;
        return;
      }
      drag.on = true;
      cam.dragging = true;
      canvas.setPointerCapture?.(e.pointerId);
    }
    cam.yaw = Math.min(limit[1], Math.max(limit[0], drag.yaw - dx * 0.0065));
    cam.lastDx = dx;
  };
  const up = () => {
    if (drag?.on) {
      // the sway picks up from where it was left, going the way it was turned
      const amp = calm ? swayCalm : sway;
      const s = Math.max(-1, Math.min(1, (cam.yaw - mid) / amp));
      const p = Math.asin(s);
      cam.phase = cam.lastDx > 0 ? Math.PI - p : p;
    }
    cam.dragging = false;
    drag = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  return {
    set,
    start,
    stop,
    setPad(p) {
      pad = { t: 0, r: 0, b: 0, l: 0, ...p };
    },
    // move in on "door" or "wood", or back out (null)
    focus(shot) {
      const f = shot && focusPoints?.[shot];
      if (f) {
        cam.at = [f[0], f[1], f[2]];
        cam.kTo = calm ? 1 + (f[3] - 1) * 0.4 : f[3];
        cam.k = cam.a < 0.05 ? cam.kTo : cam.k;
        cam.aTo = 1;
      } else cam.aTo = 0;
    },
    destroy() {
      stop();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      R.dispose();
    },
  };
}
