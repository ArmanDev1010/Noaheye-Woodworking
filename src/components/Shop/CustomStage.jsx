"use client";

import { useEffect, useId, useRef, useState } from "react";
import { WOODS, box, camera, draw, fitOf, footprint, line, outline, widthLine } from "@/components/Shop/pieceShapes";
import { finishOf, pieceOf, sentenceOf } from "@/lib/shop/custom";
import { fmt } from "@/lib/shop/fields";
import { STEPS } from "@/components/Shop/useCustom";

// The form's left side (Shop/CustomDialog; on top on a phone), on the bark
// the shop's wide banner has: the banner's sentence, now theirs, "A [wood]
// [piece] for the [room], [size].", each blank filling in as they answer
// (the one being asked underlined in oak, with a caret while it's empty; a
// blank tapped goes back to its question), and under it the piece they're
// describing, drawn as the banner draws its pieces (Shop/pieceShapes): an
// empty outline until they pick one, then put together part by part, in
// bare maple until they pick a wood, then in it; standing in the room they
// pick, a few faint lines of that room round it; on the size question its
// three measures in oak, growing and shrinking with what they type (the
// camera pulls back only when it would leave the picture).
// `compact` (12-24): the same, small, as the picture of "One piece of
// furniture" in "Is it for a room, or one piece?" (Start/KindPictures):
// a smaller sentence and tighter margins round the piece. `still`: drawn
// as it ends, without putting it together (that card is seen again).
// `bare`: no sentence, only the drawing (that card, since the user: "remove
// that text above and that text that says Your piece").

const BUILD = 1100; // ms, a piece put together
const DROP = 0.3; // of it, each part's fall
const NEXT_PART = 0.07; // between one part's start and the next's, at most
const FADE = 170; // ms, the piece there fading before the next is built
const ROOM_MS = 900; // a room's lines drawn in

const CREAM = "rgb(255 255 255 / 0.3)";
const OAK = "#cba571";
const GHOST = { W: 30, D: 16, H: 30 };

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const baseOf = (type) => (type === "vanity" ? 12 : 0);

export default function CustomStage({ flow, className = "", compact = false, still = false, bare = false }) {
  // the drawing takes the whole panel, the piece in what the sentence leaves
  // under it (on a phone that's little), the room's lines fading under the words
  const top = useRef(null);
  return (
    <div className={`custom-stage relative isolate min-h-0 overflow-hidden bg-bark text-cream ${className}`}>
      <Drawing flow={flow} top={top} compact={compact} still={still} bare={bare} />
      {bare ? <div ref={top} aria-hidden="true" /> : <Sentence flow={flow} ref={top} compact={compact} />}
    </div>
  );
}

// ── the sentence ────────────────────────────────────────────────────────
function Sentence({ flow, ref, compact = false }) {
  const a = flow.answers;
  const p = pieceOf(a.piece);
  // the size reads as it's typed, a shade lighter until it's answered
  const live = sentenceOf({ ...a, size: a.unsure ? null : flow.size, sized: Boolean(p) && (flow.sized || flow.id === "size") });
  const blank = (id, label) => <Blank key={id} flow={flow} id={id} label={label} word={live.words[id]} pending={id === "size" && !flow.sized} />;
  return (
    <div ref={ref} className={`relative z-10 ${compact ? "px-4 pb-0.5 pt-3.5 550:px-6 550:pt-5" : "px-5 pb-1 pr-16 pt-5 550:px-8 550:pr-16 550:pt-7 1080:px-10 1080:pt-10 1440:px-12"}`}>
      <p className={`pointer-events-none font-display font-semibold uppercase tracking-[0.18em] text-cream/55 ${compact ? "text-[9.5px] 550:text-[10px]" : "text-[10.5px] 700:text-[11px]"}`}>Your piece</p>
      <p
        className={`font-title font-[400] leading-[1.95] tracking-[-0.01em] text-cream ${
          compact ? "mt-0.5 text-[15px] 400:text-[16px] 550:mt-1 550:text-[18px] 1080:text-[19px] 1440:text-[20px]" : "mt-1.5 text-[20px] 400:text-[22px] 550:text-[26px] 1080:mt-3 1080:text-[29px] 1080:leading-[1.9] 1440:text-[32px]"
        }`}
      >
        <span className="pointer-events-none">A </span>
        {blank("wood", "wood")} {blank("piece", "piece")}
        <span className="pointer-events-none"> for the </span>
        {/* the comma kept with its blank, never alone at a row's start */}
        <span className="whitespace-nowrap">
          {blank("room", "room")}
          <span className="pointer-events-none">,</span>
        </span>{" "}
        <span className="whitespace-nowrap">
          {blank("size", "size")}
          <span className="pointer-events-none">.</span>
        </span>
      </p>
    </div>
  );
}

// a blank: its answer in oak (or, empty, a line: the one being asked in
// oak, 2px; no caret: a pick isn't typed (the user, 12-23: "It just seems
// like you have to type something")), what it asks under it; tapped, its
// question
function Blank({ flow, id, label, word, pending }) {
  const i = STEPS.indexOf(id);
  const now = flow.id === id && !flow.done;
  const can = !flow.done && !now && (i <= flow.reached || flow.answered(id));
  const Tag = flow.done ? "span" : "button";
  return (
    <Tag
      {...(flow.done ? {} : { type: "button", onClick: () => flow.jump(i), disabled: !can, "aria-label": `${label}: ${word ?? "not answered yet"}${can ? ". Change it" : ""}` })}
      className={`group relative inline-block max-w-full whitespace-nowrap border-b align-baseline italic leading-[1.1] transition-colors duration-300 ${
        now ? "border-b-2 border-oak" : word ? "border-oak/50" : "border-cream/30"
      } ${can ? "cursor-pointer hover:border-oak" : "cursor-default"} ${word ? "" : "min-w-[3.4em]"} rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak/60`}
    >
      {word ? (
        <span key={word} className={`inline-block max-w-[13em] truncate align-bottom ${pending ? "text-oak/70" : "cs-word text-oak"}`}>
          {word}
        </span>
      ) : (
        <span aria-hidden="true" className="inline-block w-[3.4em]">
          {"\u00a0"}
        </span>
      )}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-[calc(100%+0.3em)] font-display text-[9.5px] font-semibold not-italic uppercase leading-none tracking-[0.16em] transition-colors 550:text-[10px] 1080:text-[10.5px] ${
          now ? "text-oak" : "text-cream/50"
        }`}
      >
        {label}
      </span>
    </Tag>
  );
}

// ── the drawing ─────────────────────────────────────────────────────────

// lines on a wall at depth z, in the piece's inches
const rect = (x0, x1, y0, y1, z) => [
  [x0, y0, z],
  [x1, y0, z],
  [x1, y1, z],
  [x0, y1, z],
  [x0, y0, z],
];
const circle = (cx, cy, r, z, n = 56) => Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI), z]);
const fitIn = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// the room round it: the wall behind it (a coffee table stands out in the
// room, on a rug) and a few things on that wall, over it when it's low,
// beside it when it's tall
function roomOf(room, type, { W, D, H }) {
  const table = type === "table";
  const z = table ? -D / 2 - 34 : -D / 2 - 0.5;
  const top = baseOf(type) + H;
  const low = top <= 44;
  const side = W / 2 + 12;
  const picture = (cx, y0, w, h) => [rect(cx - w / 2, cx + w / 2, y0, y0 + h, z), rect(cx - w / 2 + 2.2, cx + w / 2 - 2.2, y0 + 2.2, y0 + h - 2.2, z)];
  const mirror = (cx, y0, w, h) => [rect(cx - w / 2, cx + w / 2, y0, y0 + h, z), rect(cx - w / 2 + 1.2, cx + w / 2 - 1.2, y0 + 1.2, y0 + h - 1.2, z)];
  const round = (cx, cy, r) => [circle(cx, cy, r, z), circle(cx, cy, r - 1.4, z)];
  const window = (x0, y0, w, h) => [
    rect(x0, x0 + w, y0, y0 + h, z),
    rect(x0 + 2.5, x0 + w - 2.5, y0 + 2.5, y0 + h - 2.5, z),
    [
      [x0 + w / 2, y0 + 2.5, z],
      [x0 + w / 2, y0 + h - 2.5, z],
    ],
    [
      [x0 + 2.5, y0 + h * 0.56, z],
      [x0 + w - 2.5, y0 + h * 0.56, z],
    ],
    rect(x0 - 1.5, x0 + w + 1.5, y0 - 1.5, y0, z),
  ];
  const pegs = (x0, y, w) => [
    rect(x0, x0 + w, y, y + 3.5, z),
    ...[0.2, 0.5, 0.8].map((f) => [
      [x0 + w * f, y + 1.75, z],
      [x0 + w * f, y + 1.75, z + 4],
    ]),
  ];
  const tallWindow = window(side, 26, 32, 50);
  const lines = {
    bedroom: low ? picture(0, top + 12, fitIn(W * 0.55, 18, 34), 24) : tallWindow,
    living: low ? picture(0, top + 12, fitIn(W * 0.6, 20, 44), 26) : tallWindow,
    dining: low ? [...picture(-fitIn(W * 0.2, 11, 16), top + 12, 18, 24), ...picture(fitIn(W * 0.2, 11, 16), top + 12, 18, 24)] : tallWindow,
    entryway: low ? round(0, top + 19, 12) : pegs(side, 56, 26),
    office: low ? [rect(-W / 2 + 2, W / 2 - 2, top + 18, top + 19.5, z), ...picture(-W * 0.22, top + 19.5, 10, 13)] : tallWindow,
    bathroom: low ? mirror(0, top + 8, fitIn(W * 0.55, 18, 36), 32) : mirror(side + 12, 40, 22, 32),
    kitchen: low ? window(-15, top + 14, 30, 26) : window(side, 30, 30, 44),
    kids: low ? [...picture(-11, top + 12, 14, 14), ...picture(9, top + 16, 12, 16)] : tallWindow,
  }[room] ?? [];
  const rug = table
    ? [
        [-W / 2 - 12, 0.1, -D / 2 - 12],
        [W / 2 + 12, 0.1, -D / 2 - 12],
        [W / 2 + 12, 0.1, D / 2 + 12],
        [-W / 2 - 12, 0.1, D / 2 + 12],
        [-W / 2 - 12, 0.1, -D / 2 - 12],
      ]
    : null;
  return { z, lines, rug: room ? rug : null };
}

// how far the floor goes up from 50px over the foot: as far as its front
// corner and the measures under it need to stay in the picture, else so the
// piece and its room's lines sit in the middle of what the sentence leaves
// (never past 24px under it)
function liftOf(frame, ppi, type, room, dims, M) {
  const cam = camera({ ppi, cx: frame.w / 2, floor: frame.h - M.floor, mid: 24 });
  const fp = footprint({ W: dims.W, D: dims.D }, cam);
  const bottom = fp.cy + fp.h / 2 + (type ? 34 : 8);
  if (bottom > frame.h - 10) return bottom - (frame.h - 10);
  const crown = cam.at([-dims.W / 2, baseOf(type) + dims.H, -dims.D / 2])[1];
  let high = crown;
  for (const l of roomOf(room, type, dims).lines) for (const pt of l) high = Math.min(high, cam.at(pt)[1]);
  const below = frame.h - 10 - bottom;
  const above = high - (frame.top + M.gap);
  return Math.max(0, Math.min((below - above) / 2, crown - (frame.top + M.gap)));
}

// the floor over the picture's foot, the room left under the sentence (px)
const ROOMY = { floor: 50, gap: 24 };
const TIGHT = { floor: 36, gap: 20 };

function Drawing({ flow, top, compact = false, still = false, bare = false }) {
  const area = useRef(null);
  const [frame, setFrame] = useState(null);
  // (bare, the piece about half the picture's height, with air over it)
  const M = bare ? { floor: 40, gap: Math.round((frame?.h ?? 0) * 0.27) } : compact ? TIGHT : ROOMY;
  const fade = `cs${useId().replace(/[^a-z0-9]/gi, "")}`;
  const [, setTick] = useState(0);
  const a = flow.answers;
  const p = pieceOf(a.piece);
  const type = p?.type ?? null;
  const dims = p ? flow.size : GHOST;
  const rgb = WOODS[finishOf(a.wood) ? a.wood : "unsure"].rgb;
  const measures = flow.done ? (a.unsure ? 0 : 1) : flow.id === "size" && !a.unsure ? 3 : flow.sized && !a.unsure ? 1 : 0;

  // its size on the page, and how far down the sentence comes
  useEffect(() => {
    const el = area.current;
    const words = top.current;
    if (!el || !words) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w && h) setFrame((f) => (f && f.w === w && f.h === h && f.top === words.offsetHeight ? f : { w, h, top: words.offsetHeight }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(words);
    return () => ro.disconnect();
  }, [top]);

  // how many pixels an inch: the piece's usual size fills the picture, and
  // only a bigger one makes the camera pull back
  // (in what the sentence leaves: the piece's top 24px under it, its floor
  // 50px over the foot; its place, before one is picked, a little smaller)
  const base = baseOf(type);
  // (fitOf keeps 60px: the floor's 50 and 10 over the piece)
  const fitTo = (d) => fitOf(d, frame.w * (frame.w < 500 ? 0.66 : 0.7), frame.h - frame.top - M.floor - M.gap + 60);
  const ppi = frame ? (p ? Math.min(fitTo({ W: p.W, D: p.D, H: p.H + base }), fitTo({ W: dims.W, D: dims.D, H: dims.H + base })) : fitTo(GHOST) * 0.8) : null;

  // what's drawn, easing toward what's answered (one loop, until it settles)
  const anim = useRef(null);
  const want = useRef(null);
  const lift = frame && ppi ? liftOf(frame, ppi, type, a.room, dims, M) : 0;
  want.current = { ...dims, rgb, m: Math.min(1, measures), ppi, lift };
  const raf = useRef(0);
  useEffect(() => {
    const now = performance.now();
    const st = anim.current;
    if (!st) {
      anim.current = { type, room: a.room, ...dims, rgb: [...rgb], ppi, lift, m: Math.min(1, measures), builtAt: type && !still ? now : -1e9, roomAt: still ? -1e9 : now, was: null, last: now };
    } else {
      if (st.type !== type) {
        st.was = st.type ? { type: st.type, W: st.W, D: st.D, H: st.H, rgb: [...st.rgb], at: now } : null;
        st.type = type;
        st.builtAt = now + (st.was ? FADE : 0);
        // a new piece comes in at its own size, not grown from the last
        Object.assign(st, dims);
      }
      if (st.room !== a.room) {
        st.room = a.room;
        st.roomAt = now;
      }
      if (st.ppi == null) {
        st.ppi = ppi;
        st.lift = lift;
      }
    }
    if (raf.current) return;
    const step = (t) => {
      const s = anim.current;
      const w = want.current;
      const dt = Math.min(64, t - s.last);
      s.last = t;
      const k = (ms) => 1 - Math.exp(-dt / ms);
      let moving = false;
      const near = (key, ms, eps) => {
        if (w[key] == null) return;
        if (s[key] == null) s[key] = w[key];
        s[key] += (w[key] - s[key]) * k(ms);
        if (Math.abs(w[key] - s[key]) > eps) moving = true;
        else s[key] = w[key];
      };
      near("W", 110, 0.02);
      near("D", 110, 0.02);
      near("H", 110, 0.02);
      near("m", 140, 0.01);
      near("ppi", 180, 0.002);
      near("lift", 220, 0.3);
      s.rgb = s.rgb.map((v, i) => {
        const n = v + (w.rgb[i] - v) * k(160);
        if (Math.abs(w.rgb[i] - n) > 0.5) {
          moving = true;
          return n;
        }
        return w.rgb[i];
      });
      if (t - s.builtAt < BUILD || t - s.roomAt < ROOM_MS || (s.was && t - s.was.at < FADE)) moving = true;
      setTick((n) => n + 1);
      raf.current = moving ? requestAnimationFrame(step) : 0;
    };
    anim.current.last = now;
    raf.current = requestAnimationFrame(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, a.room, rgb.join(), dims.W, dims.D, dims.H, measures, ppi, lift]);
  // (raf back to 0, or a remount (React's dev double mount) never restarts it)
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    },
    [],
  );

  const s = anim.current;
  let art = null;
  if (frame && s && s.ppi != null) {
    const cam = camera({ ppi: s.ppi, cx: frame.w / 2, floor: frame.h - M.floor - (s.lift ?? 0), mid: 24 });
    // (bare, the room's lines fade out over the piece as under a sentence:
    // a picture over a nightstand would be cut by the frame's top)
    art = <Scene w={frame.w} h={frame.h} top={bare ? Math.round(M.gap * 0.6) : frame.top} fade={fade} cam={cam} s={s} now={performance.now()} cur={{ W: s.W, D: s.D, H: s.H }} answers={a} p={p} measures={measures} dims={dims} />;
  }

  return (
    <div ref={area} className="pointer-events-none absolute inset-0 select-none">
      {art}
    </div>
  );
}

function Scene({ w, h, top, fade, cam, s, now, cur, answers, p, measures, dims }) {
  const type = s.type;
  const base = baseOf(type);
  // the room: its wall's foot and the floor's shade, the light on the wall,
  // its lines drawn in
  const room = roomOf(answers.room, type, cur);
  const drawn = (k) => clamp01((now - s.roomAt - k * 50) / (ROOM_MS - 300));
  const foot = (y) => line([[-600, y, room.z], [600, y, room.z]], cam);
  const [a, b] = [cam.at([-600, 0, room.z]), cam.at([600, 0, room.z])];
  const mid = cam.at([0, (base + cur.H) / 2, 0]);

  // the piece there before, fading
  let was = null;
  if (s.was && now - s.was.at < FADE) {
    const o = 1 - clamp01((now - s.was.at) / FADE);
    was = (
      <g opacity={o}>
        {draw(s.was.type, s.was, s.was.rgb, cam).map((part, i) => (
          <g key={i}>
            {part.map((x, k) => (
              <path key={k} d={x.d} fill={x.fill} stroke={x.stroke} strokeWidth="0.6" strokeLinejoin="round" />
            ))}
          </g>
        ))}
      </g>
    );
  }

  // the piece, a part at a time (or, none picked yet, its place in dashes)
  let piece = null;
  let landed = 0;
  if (type) {
    const t = (now - s.builtAt) / BUILD;
    const n = draw(type, cur, s.rgb, cam).length;
    const next = Math.min(NEXT_PART, (0.62 - DROP) / Math.max(1, n - 1));
    const fall = (i) => clamp01((t - i * next) / DROP);
    const lift = (i) => (1 - ease(fall(i))) * Math.min(cur.H * 0.4, 16);
    const parts = t >= 1 ? draw(type, cur, s.rgb, cam) : draw(type, cur, s.rgb, cam, lift);
    landed = parts.reduce((m, _, i) => m + fall(i), 0) / parts.length;
    piece = parts.map((part, i) => {
      const o = clamp01(fall(i) / 0.35);
      return o > 0.001 ? (
        <g key={i} opacity={o < 1 ? o : undefined}>
          {part.map((x, k) => (
            <path key={k} d={x.d} fill={x.fill} stroke={x.stroke} strokeWidth="0.6" strokeLinejoin="round" />
          ))}
        </g>
      ) : null;
    });
  } else if (!s.was || now - s.was.at >= FADE) {
    piece = (
      <g>
        {outline([box(-GHOST.W / 2, GHOST.W / 2, 0, GHOST.H, -GHOST.D / 2, GHOST.D / 2)], cam).map((d, k) => (
          <path key={k} d={d} fill="rgb(255 255 255 / 0.03)" stroke="rgb(255 255 255 / 0.4)" strokeWidth="1" strokeDasharray="4 4" strokeLinejoin="round" />
        ))}
      </g>
    );
  }

  const f = footprint({ W: cur.W, D: cur.D }, cam);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="absolute inset-0 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${fade}g`} gradientUnits="userSpaceOnUse" x1="0" y1={top - 16} x2="0" y2={top + 36}>
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id={fade} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
          <rect width={w} height={h} fill={`url(#${fade}g)`} />
        </mask>
        <radialGradient id="cs-glow">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cs-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.14" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={mid[0]} cy={mid[1]} rx={Math.max(w, h) * 0.6} ry={Math.max(w, h) * 0.48} fill="url(#cs-glow)" />
      <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${b[0]} ${h + 20}L${a[0]} ${h + 20}Z`} fill="rgb(0 0 0 / 0.16)" />
      <path d={foot(0) + foot(4.5)} fill="none" stroke={CREAM} strokeWidth="1" />
      {room.rug && <path d={line(room.rug, cam, true)} fill="rgb(255 255 255 / 0.035)" stroke={CREAM} strokeWidth="1" opacity={drawn(0)} />}
      <g mask={`url(#${fade})`}>
      {room.lines.map((l, k) => (
        <path key={`${answers.room}-${k}`} d={line(l, cam)} pathLength="1" fill="none" stroke={CREAM} strokeWidth="1" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - drawn(k + 1)} />
      ))}
      </g>
      {type && <ellipse cx={f.cx} cy={f.cy + 3} rx={f.w * 0.64} ry={Math.max(9, f.h * 0.95)} fill="url(#cs-shadow)" opacity={landed * (base ? 0.55 : 1)} />}
      {was}
      {piece}
      {type && s.m > 0.01 && <Measures cam={cam} cur={cur} dims={dims} p={p} base={base} shown={measures} o={s.m} />}
    </svg>
  );
}

// its measures in oak: all three while the size is asked (the width on the
// floor in front, the height up its back corner, the depth along the floor
// at its left), else the one the sentence gives
function Measures({ cam, cur, dims, p, base, shown, o }) {
  const keys = shown >= 3 ? ["W", "D", "H"] : [p.say];
  const tick = (pts) => line(pts, cam);
  const out = [];
  for (const key of keys) {
    const label = `${fmt(dims[key])} in`;
    if (key === "W") {
      const l = widthLine({ W: cur.W, D: cur.D }, cam, 6);
      out.push(
        <g key="W">
          <path d={l.d} fill="none" stroke={OAK} strokeWidth="1.25" />
          <text x={l.x} y={l.y + 21} textAnchor="middle" fill={OAK} className="font-display text-[12.5px] font-semibold tabular-nums">
            {label}
          </text>
        </g>,
      );
    } else if (key === "H") {
      const x = -cur.W / 2 - 6;
      const z = -cur.D / 2;
      const y0 = base;
      const y1 = base + cur.H;
      const d = tick([[x, y0, z], [x, y1, z]]) + tick([[x - 1.6, y0, z], [x + 1.6, y0, z]]) + tick([[x - 1.6, y1, z], [x + 1.6, y1, z]]);
      const c = cam.at([x, (y0 + y1) / 2, z]);
      out.push(
        <g key="H">
          <path d={d} fill="none" stroke={OAK} strokeWidth="1.25" />
          <text x={c[0] - 10} y={c[1]} textAnchor="end" dominantBaseline="middle" fill={OAK} className="font-display text-[12.5px] font-semibold tabular-nums">
            {label}
          </text>
        </g>,
      );
    } else {
      const x = -cur.W / 2 - 6;
      const d = tick([[x, 0, -cur.D / 2], [x, 0, cur.D / 2]]) + tick([[x - 1.6, 0, cur.D / 2], [x + 1.6, 0, cur.D / 2]]);
      const c = cam.at([x - 2, 0, cur.D / 2 + 2]);
      out.push(
        <g key="D">
          <path d={d} fill="none" stroke={OAK} strokeWidth="1.25" />
          <text x={c[0] - 6} y={c[1] + 14} textAnchor="end" fill={OAK} className="font-display text-[12.5px] font-semibold tabular-nums">
            {label}
          </text>
        </g>,
      );
    }
  }
  return <g opacity={o < 1 ? o : undefined}>{out}</g>;
}

