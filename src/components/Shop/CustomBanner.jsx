"use client";

import { useEffect, useRef, useState } from "react";
import { PiPencilSimpleLine } from "react-icons/pi";
import { WOODS, box, camera, draw, fitOf, footprint, line, outline, widthLine } from "@/components/Shop/pieceShapes";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { useStartDialog } from "@/context/StartContext";
import { CUSTOM_PIECES } from "@/data/shop";

// The shop's wide banner, after every piece (12-23; redone twice the same
// day, the user: "Lets make the background not gray but rather with I told
// you about the custom piece just think fo something creative please", the
// custom piece being "a couple of questions… rather pieces… we get a rough
// idea and we call them"; then "I like the text moving thing very much
// just add a visual thing alongside"; then "instead of this "Have something
// else in mind?"… something so people understand what this is for. Remove
// this paragraph").
// On the bark, edge to edge: "Not in the shop? Tell us what to build." and
// under it, as the example of what they'd tell us, a sentence with blanks,
// as a form would have them: "A
// [walnut] [bench] for the [entryway], [60 inches long]." Each blank is
// underlined with what it asks under it (wood, piece, room, size), and
// every few seconds they roll to another piece someone could ask for
// (CUSTOM_PIECES, the same as the tile in the list), left to right as if
// answered one after another, each blank taking its new answer's width as
// it rolls (the words after it move along with it, never to another row:
// the rows are set: two, on a phone too since 12-24 (the user: "make it 2
// rows instead of 3. You can decrease size"): there it's sized to the
// width it has (its longest row, mid-roll, is 13.5em: "for the family
// room, 40 inches wide."), at most 30px, and the title over it a little
// smaller, so the sentence stays the big one). Under it "Design
// your custom piece" (as the hero's; it does nothing yet).
// Beside it from 1080px (under the sentence before) the piece the sentence
// names, drawn as the tile's (Shop/pieceShapes) in its wood, standing in
// the room it names, a few faint lines of that room's wall round it (a
// round mirror and coat pegs in the entryway, a window beside the living
// room's bookcase, a picture and a runner in the hallway, a sofa and a rug
// in the family room), the light on the wall behind it, its size measured
// in oak as the sentence gives it (its length, width or height). As the
// blanks roll it follows them: the piece there fades with its room, the
// new one is put together part by part, its room drawn in round it, then
// its measure. The words come up once a third of it is in view and the
// first piece is built; it rolls only in view and with the tab shown,
// Reduce Motion or not (as the hero's rolling word and the site's other
// drawings).

const EVERY = 4200;
const NEXT = 150; // between one blank's roll and the next's

const ANSWERS = {
  wood: CUSTOM_PIECES.map((p) => WOODS[p.wood].name.toLowerCase()),
  piece: CUSTOM_PIECES.map((p) => p.piece),
  room: CUSTOM_PIECES.map((p) => p.room),
  size: CUSTOM_PIECES.map((p) => p.size),
};

export default function CustomBanner() {
  const { openCustom } = useStartDialog();
  const root = useRef(null);
  const [s, setS] = useState({ at: 0, was: null, n: 0 });
  const [go, setGo] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let seen = false;
    let id = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (e.intersectionRatio >= 0.34 && el.dataset.in !== "go") {
          el.dataset.in = "go";
          setGo(true);
          // the first turn a whole beat after the first piece is built
          id = setInterval(() => {
            if (!seen || document.hidden) return;
            setS((p) => ({ at: (p.at + 1) % CUSTOM_PIECES.length, was: p.at, n: p.n + 1 }));
          }, EVERY);
        }
      },
      { threshold: [0, 0.34] },
    );
    io.observe(el);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, []);

  const blank = (key, label, k) => <Blank key={key} words={ANSWERS[key]} label={label} s={s} delay={k * NEXT} />;

  return (
    <section ref={root} data-in="wait" className={`custom-banner relative isolate overflow-hidden bg-bark text-cream ${EDGE}`} aria-labelledby="custom-banner-title">
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.custom-banner .cb-rise{opacity:1!important}</style>" }} />
      <div
        className={`${WRAP} grid grid-cols-[minmax(0,1fr)] py-14 700:py-16 1080:grid-cols-[minmax(0,1fr)_clamp(340px,32vw,600px)] 1080:grid-rows-[auto_auto] 1080:gap-x-12 1080:py-14 1440:gap-x-16 1440:py-16`}
      >
        <div className="min-w-0 1080:self-end">
          <h2
            id="custom-banner-title"
            className="cb-rise pointer-events-none text-balance font-title text-[18px] font-[450] leading-[1.2] tracking-[-0.005em] text-cream/80 400:text-[19px] 550:text-[21px] 700:text-[24px] 1440:text-[26px]"
          >
            Not in the shop? Tell us what to build.
          </h2>
          {/* an example, for the eye: what it asks is said in the line under it */}
          <p
            aria-hidden="true"
            className="cb-rise pointer-events-none mt-3 select-none font-title text-[min(calc((100vw-56px)/13.8),30px)] font-[400] leading-[1.9] tracking-[-0.012em] max-700:whitespace-nowrap 700:mt-5 700:text-[40px] 700:leading-[1.8] 1280:text-[44px] 1440:text-[50px] 1600:text-[52px]"
            style={{ "--d": "0.1s" }}
          >
            A {blank("wood", "wood", 0)} {blank("piece", "piece", 1)}
            <br /> for the {blank("room", "room", 2)}, {blank("size", "size", 3)}.
          </p>
        </div>
        <PieceInRoom s={s} go={go} />
        <div className="cb-rise min-w-0 1080:col-start-1 1080:row-start-2 1080:mt-9 1080:self-start" style={{ "--d": "0.2s" }}>
          <PillButton look="oak" size="sm" icon={PiPencilSimpleLine} onClick={() => openCustom()} className="mt-6 max-550:w-full max-550:justify-between 1080:mt-0">
            Design your custom piece
          </PillButton>
        </div>
      </div>
    </section>
  );
}

// the piece the sentence names, in its room ------------------------------

const TURN = 1700; // ms, one piece into the next
const OUT = 0.2; // of the turn: the one there fades with its room
const IN = 0.2; // the new one's first part starts to drop
const DROP = 0.3; // each part's fall
const NEXT_PART = 0.07; // between one part's start and the next's, at most
const ROOM = 0.3; // its room starts to draw in
const DIM = 0.55; // its measure starts

const CREAM = "rgb(255 255 255 / 0.3)";
const OAK = "#cba571";

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

// lines on the wall (z), in the piece's inches
const rect = (x0, x1, y0, y1, z) => [
  [x0, y0, z],
  [x1, y0, z],
  [x1, y1, z],
  [x0, y1, z],
  [x0, y0, z],
];
const circle = (cx, cy, r, z, n = 56) => Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI), z]);

// each room: its wall (z) behind the piece, the lines on it and on the
// floor, the furniture drawn round it as outlines, and what the camera
// fits (the piece, or the piece with the sofa behind it)
const ROOMS = {
  entryway: ({ W, D }) => {
    const z = -D / 2 - 0.5;
    const x = W / 2 - 4;
    return {
      z,
      lines: [circle(-8, 47, 14, z), circle(-8, 47, 12.6, z), rect(x, x + 26, 52, 55.5, z), ...[x + 5, x + 13, x + 21].map((p) => [[p, 53.75, z], [p, 53.75, z + 4]])],
    };
  },
  "living room": ({ W, D }) => {
    const z = -D / 2 - 0.5;
    const x = W / 2 + 12;
    return {
      z,
      lines: [rect(x, x + 34, 26, 80, z), rect(x + 2.5, x + 31.5, 28.5, 77.5, z), [[x + 17, 28.5, z], [x + 17, 77.5, z]], [[x + 2.5, 53, z], [x + 31.5, 53, z]], rect(x - 1.5, x + 35.5, 24.5, 26, z)],
    };
  },
  hallway: ({ D }) => {
    const z = -D / 2 - 0.5;
    return {
      z,
      fit: { W: 40, D: 14, H: 58 },
      floor: [
        [-34, 0.1, D / 2 + 3],
        [34, 0.1, D / 2 + 3],
        [34, 0.1, D / 2 + 27],
        [-34, 0.1, D / 2 + 27],
        [-34, 0.1, D / 2 + 3],
      ],
      lines: [rect(-12, 12, 44, 60, z), rect(-9.5, 9.5, 46.5, 57.5, z)],
    };
  },
  "family room": ({ D }) => {
    const z = -D / 2 - 48;
    const f = z + 34.5; // the sofa's front
    return {
      z,
      fit: { W: 76, D: 40, H: 34 },
      floor: [
        [-46, 0.1, -36],
        [46, 0.1, -36],
        [46, 0.1, 30],
        [-46, 0.1, 30],
        [-46, 0.1, -36],
      ],
      lines: [rect(-20, 20, 44, 62, z), rect(-17.5, 17.5, 46.5, 59.5, z)],
      sofa: [box(-42, 42, 17, 31, z + 0.5, z + 9.5), box(-42, 42, 2, 17, z + 0.5, f), box(36, 42, 17, 24, z + 9.5, f), box(-42, -36, 17, 24, z + 9.5, f)],
      seams: [
        [
          [0, 17, z + 9.5],
          [0, 17, f],
          [0, 2, f],
        ],
        [
          [0, 17, z + 9.5],
          [0, 31, z + 9.5],
        ],
      ],
    };
  },
};

// how the sentence measures it: its height ("72 inches tall") or its width
const measureOf = (p) => (/tall/.test(p.size) ? "H" : "W");

function PieceInRoom({ s, go }) {
  const stage = useRef(null);
  const [size, setSize] = useState(null);
  const [anim, setAnim] = useState({ n: -1, t: 0 });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      if (w && h) setSize({ w: Math.round(w), h: Math.round(h) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // each turn (and the first build once it's in view)
  useEffect(() => {
    if (!go) return;
    let raf = 0;
    let t0 = 0;
    const n = s.n;
    const step = (now) => {
      t0 ||= now;
      const t = Math.min(1, (now - t0) / TURN);
      setAnim({ n, t });
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [go, s.n]);

  const t = anim.n === s.n ? anim.t : 0;
  const cur = CUSTOM_PIECES[s.at];
  const was = s.was !== null ? CUSTOM_PIECES[s.was] : null;

  let art = null;
  if (size && go) {
    const { w, h } = size;
    const gone = was ? clamp01(t / OUT) : 1;
    const old = was && gone < 1;
    // the first one comes at once; later ones once the one there has gone
    const start = was ? IN : 0;
    const p = old ? was : cur;
    art = (
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="absolute inset-0" aria-hidden="true">
        <defs>
          <radialGradient id="cb-glow">
            <stop offset="0" stopColor="#fff" stopOpacity="0.13" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.045" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cb-shadow">
            <stop offset="0" stopColor="#000" stopOpacity="0.42" />
            <stop offset="0.6" stopColor="#000" stopOpacity="0.14" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g opacity={old ? 1 - ease(gone) : undefined}>
          <Scene p={p} w={w} h={h} t={old ? 1 : t} start={old ? 0 : start} still={old} />
        </g>
      </svg>
    );
  }

  return (
    <div
      ref={stage}
      className="cb-stage pointer-events-none relative mt-3 h-[clamp(250px,74vw,320px)] select-none 550:h-[340px] 700:mt-6 700:h-[380px] 1080:col-start-2 1080:row-span-2 1080:row-start-1 1080:-my-14 1080:mt-[-56px] 1080:h-auto 1080:min-h-[400px] 1440:-my-16 1440:min-h-[440px]"
    >
      {art}
    </div>
  );
}

// one piece in its room at a point of its turn (`t`, from `start`): its
// room's wall and floor, the light on the wall, the furniture round it,
// the piece put together part by part, then its measure
function Scene({ p, w, h, t, start, still }) {
  const room = ROOMS[p.room](p);
  const fit = room.fit ?? p;
  const floor = h - 74;
  // inside the part that isn't faded at its sides, and never larger than
  // a stage 470px tall would show it (a narrow, tall stage from 1080 to 1279)
  const cam = camera({ ppi: fitOf(fit, w * 0.64, Math.min(h, 470) - 70), cx: w / 2, floor, mid: 24 });
  const wood = WOODS[p.wood].rgb;

  // the piece, a part at a time
  const parts = draw(p.type, p, wood, cam);
  const next = Math.min(NEXT_PART, (0.62 - DROP) / Math.max(1, parts.length - 1));
  const fall = (i) => (still ? 1 : clamp01((t - start - i * next) / DROP));
  const lift = (i) => (1 - ease(fall(i))) * Math.min(p.H * 0.4, 16);
  const built = still || t >= 1 ? parts : draw(p.type, p, wood, cam, lift);
  const landed = built.reduce((n, _, i) => n + fall(i), 0) / built.length;

  // its room, drawn in
  const drawn = (k) => (still ? 1 : clamp01((t - start - ROOM - k * 0.05) / 0.4));
  const base = (y) => line([[-400, y, room.z], [400, y, room.z]], cam);
  const [a, b] = [cam.at([-400, 0, room.z]), cam.at([400, 0, room.z])];
  const mid = cam.at([0, p.H / 2, 0]);
  const f = footprint(p, cam);

  // its measure, as the sentence gives it
  const m = still ? 1 : ease(clamp01((t - start - DIM) / (1 - start - DIM)));
  const kind = measureOf(p);
  let measure = null;
  if (m > 0.001) {
    if (kind === "W") {
      const span = p.W * m;
      const l = widthLine({ W: span, D: p.D }, cam, 6);
      measure = (
        <>
          <path d={l.d} fill="none" stroke={OAK} strokeWidth="1.25" />
          <text x={l.x} y={l.y + 21} textAnchor="middle" fill={OAK} className="font-display text-[12.5px] font-semibold tabular-nums">
            {Math.round(span)} in
          </text>
        </>
      );
    } else {
      const span = p.H * m;
      const x = -p.W / 2 - 6;
      const z = -p.D / 2;
      const d = line([[x, 0, z], [x, span, z]], cam) + line([[x - 1.6, 0, z], [x + 1.6, 0, z]], cam) + line([[x - 1.6, span, z], [x + 1.6, span, z]], cam);
      const c = cam.at([x, span / 2, z]);
      measure = (
        <>
          <path d={d} fill="none" stroke={OAK} strokeWidth="1.25" />
          <text x={c[0] - 10} y={c[1]} textAnchor="end" dominantBaseline="middle" fill={OAK} className="font-display text-[12.5px] font-semibold tabular-nums">
            {Math.round(span)} in
          </text>
        </>
      );
    }
  }

  const room1 = drawn(0);
  return (
    <>
      <ellipse cx={mid[0]} cy={mid[1]} rx={Math.max(w, h) * 0.62} ry={Math.max(w, h) * 0.5} fill="url(#cb-glow)" opacity={room1} />
      <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${b[0]} ${h + 20}L${a[0]} ${h + 20}Z`} fill="rgb(0 0 0 / 0.16)" opacity={room1} />
      <path d={base(0) + base(4.5)} fill="none" stroke={CREAM} strokeWidth="1" opacity={room1} />
      {room.floor ? <path d={line(room.floor, cam, true)} fill="rgb(255 255 255 / 0.035)" stroke={CREAM} strokeWidth="1" opacity={drawn(1)} /> : null}
      {room.lines.map((l, k) => (
        <path key={k} d={line(l, cam)} pathLength="1" fill="none" stroke={CREAM} strokeWidth="1" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - drawn(k + 1)} />
      ))}
      {room.sofa ? (
        <g opacity={drawn(2)}>
          {outline(room.sofa, cam).map((d, k) => (
            <path key={k} d={d} fill="#54453a" stroke={CREAM} strokeWidth="1" strokeLinejoin="round" />
          ))}
          {room.seams.map((l, k) => (
            <path key={k} d={line(l, cam)} fill="none" stroke={CREAM} strokeWidth="1" />
          ))}
        </g>
      ) : null}
      <ellipse cx={f.cx} cy={f.cy + 3} rx={f.w * 0.64} ry={Math.max(9, f.h * 0.95)} fill="url(#cb-shadow)" opacity={landed} />
      {built.map((part, i) => {
        const o = clamp01(fall(i) / 0.35);
        return o > 0.001 ? (
          <g key={i} opacity={o < 1 ? o : undefined}>
            {part.map((x, k) => (
              <path key={k} d={x.d} fill={x.fill} stroke={x.stroke} strokeWidth="0.6" strokeLinejoin="round" />
            ))}
          </g>
        ) : null;
      })}
      {measure}
    </>
  );
}

// a blank: its answer, rolling to the next one (`.roll`, as the hero's
// word), as wide as the answer shown, going to the next one's width as it
// rolls (each answer measured in its own font: `ruler`); an oak line just
// under it, what it asks under the line
function Blank({ words, label, s, delay }) {
  const ruler = useRef(null);
  const [widths, setWidths] = useState(null);
  useEffect(() => {
    const el = ruler.current;
    if (!el) return;
    const read = () => setWidths([...el.children].map((c) => c.getBoundingClientRect().width));
    read();
    document.fonts?.ready.then(read);
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const width = widths ? `calc(${widths[s.at].toFixed(1)}px + 0.08em)` : undefined;
  return (
    <span
      className="relative inline-block whitespace-nowrap border-b border-oak/50 align-baseline leading-[1.12] [overflow-x:clip]"
      style={{ width, transition: `width 0.65s var(--ease-out-soft) ${delay}ms` }}
    >
      <span ref={ruler} aria-hidden="true" className="invisible absolute left-0 top-0 flex flex-col items-start italic">
        {words.map((w, i) => (
          <span key={i} className="whitespace-nowrap">
            {w}
          </span>
        ))}
      </span>
      <span className="roll italic text-oak" style={{ "--roll-d": `${delay}ms` }}>
        {s.was !== null && (
          <span key={`o${s.n}`} className="roll-out cb-roll">
            {words[s.was]}
          </span>
        )}
        <span key={`i${s.n}`} className={s.n ? "roll-in cb-roll" : undefined}>
          {words[s.at]}
        </span>
      </span>
      <span className="absolute left-0 top-[calc(100%+0.28em)] font-display text-[10px] font-semibold not-italic uppercase leading-none tracking-[0.16em] text-cream/55 700:text-[11px]">
        {label}
      </span>
    </span>
  );
}
