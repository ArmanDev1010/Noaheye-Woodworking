"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PiPencilSimpleLineFill } from "react-icons/pi";
import { FINISHES } from "@/data/start";

// The shop's "Made to measure" tile's two pictures (Shop/CustomTile, 12-23;
// the user: "something like we have when we click on the call to action btn
// in the site where 2 options come fourth. The form and the 3d. And they
// have short animations"). As the choice's (Start/ChoicePictures), each
// plays what that way is like: the questions as the form's own card answered
// one after another, here for a piece (which piece, its size, its wood,
// then what happens next), and a piece drawn in 3D being made wider by
// dragging its end, then built in oak. Each plays once when the tile comes
// into view and again when it's pointed at (a new key, CustomTile). The
// questions use the choice's CSS (.cq-*), the drawing its own timeline.

const T = [0.25, 1.5, 2.75, 4]; // when each question comes in
export const ASK_MS = 4600;
export const DRAW_MS = 3800;

const INK = "#2a211b";
const MUTED = "#6e6256";
const BARK = "#4b3c30";
const OAK = "#cba571";
const OAK_DEEP = "#8a6236";
const EDGE = "#e2dbd0";
const WARM = "#f7f1e8";
const PICKED = "#b5492c"; // the planner's own
const GROUND = "#3a2e25"; // the tile's panels (bark-deep)

const at = (s) => ({ "--d": `${s}s` });

// ── Tell us about it ───────────────────────────────────────────────────
export function AskPicture({ className = "" }) {
  const uid = useId().replace(/:/g, "");
  const box = { x: 18, y: 62, w: 74.67, h: 76, gap: 6 };
  const cols = [0, 1, 2].map((k) => box.x + k * (box.w + box.gap));
  const woods = ["oak", "walnut", "white"].map((s) => FINISHES.find((f) => f.slug === s));
  const steps = [
    {
      lead: "What are we ",
      bold: "building?",
      pick: 2,
      options: [
        { name: "Nightstand", art: (cx, y) => <Nightstand cx={cx} y={y} /> },
        { name: "Desk", art: (cx, y) => <Desk cx={cx} y={y} /> },
        { name: "Console", art: (cx, y) => <Console cx={cx} y={y} /> },
      ],
    },
    { lead: "What ", bold: "size?", sizes: [["Width", "72″"], ["Depth", "18″"], ["Height", "30″"]] },
    {
      lead: "Choose your ",
      bold: "wood.",
      pick: 1,
      options: woods.map((f) => ({ name: f.title, art: (cx, y) => <Chip f={f} x={cx - 13} y={y + 11} /> })),
    },
  ];

  return (
    <svg viewBox="52 14 296 194" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <filter id={`${uid}-lift`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#000" floodOpacity="0.25" />
        </filter>
      </defs>
      {/* the questions still to come, behind */}
      <rect x="92" y="22" width="216" height="160" rx="14" fill="#fff" opacity="0.28" />
      <rect x="78" y="31" width="244" height="160" rx="14" fill="#fff" opacity="0.55" />

      <g transform="translate(64 40)">
        <rect width="272" height="160" rx="14" fill="#fff" filter={`url(#${uid}-lift)`} />
        {/* the progress: a bar each, filled as its question comes */}
        {T.map((t, i) => {
          const x = 18 + i * (54.5 + 6);
          return (
            <g key={i}>
              <rect x={x} y="16" width="54.5" height="3" rx="1.5" fill="#ebe6de" />
              <rect x={x} y="16" width="54.5" height="3" rx="1.5" fill={INK} className="cq-bar" style={at(t)} />
            </g>
          );
        })}

        {steps.map((s, i) => (
          <g key={i} className="cq-step" style={at(T[i])}>
            <Title lead={s.lead} bold={s.bold} />
            {s.sizes
              ? s.sizes.map(([label, value], k) => {
                  const x = cols[k];
                  const cx = x + box.w / 2;
                  return (
                    <g key={label}>
                      <rect x={x} y={box.y} width={box.w} height={box.h} rx="10" fill="#fff" stroke={EDGE} />
                      <text x={cx} y={box.y + 22} textAnchor="middle" fontSize="9.5" fontWeight="600" letterSpacing="0.6" fill={MUTED} className="font-display">
                        {label.toUpperCase()}
                      </text>
                      {/* typed in, one after another */}
                      <g className="cq-pick" style={at(T[i] + 0.35 + k * 0.22)}>
                        <rect x={x} y={box.y} width={box.w} height={box.h} rx="10" fill={WARM} stroke={BARK} strokeOpacity="0.7" />
                        <text x={cx} y={box.y + 22} textAnchor="middle" fontSize="9.5" fontWeight="600" letterSpacing="0.6" fill={MUTED} className="font-display">
                          {label.toUpperCase()}
                        </text>
                        <text x={cx} y={box.y + 52} textAnchor="middle" fontSize="20" fontWeight="700" fill={INK} className="font-display">
                          {value}
                        </text>
                      </g>
                    </g>
                  );
                })
              : s.options.map((o, k) => {
                  const x = cols[k];
                  const cx = x + box.w / 2;
                  const on = k === s.pick;
                  return (
                    <g key={k}>
                      <rect x={x} y={box.y} width={box.w} height={box.h} rx="10" fill="#fff" stroke={EDGE} />
                      {on && <rect x={x} y={box.y} width={box.w} height={box.h} rx="10" fill={WARM} stroke={BARK} strokeOpacity="0.7" className="cq-pick" style={at(T[i] + 0.6)} />}
                      {o.art(cx, box.y)}
                      <text x={cx} y={box.y + 60} textAnchor="middle" fontSize="10" fontWeight="600" fill={INK} className="font-display">
                        {o.name}
                      </text>
                      <circle cx={x + box.w - 9} cy={box.y + 9} r="4.5" fill="#fff" stroke={BARK} strokeOpacity="0.3" />
                      {on && (
                        <g className="cq-check" style={at(T[i] + 0.6)}>
                          <circle cx={x + box.w - 9} cy={box.y + 9} r="5" fill={BARK} />
                          <path d={`M${x + box.w - 11.2} ${box.y + 9.1} l1.6 1.6 l3 -3.2`} fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                        </g>
                      )}
                    </g>
                  );
                })}
          </g>
        ))}

        {/* then: we draw it and price it */}
        <g className="cq-last" style={at(T[3])}>
          <Title lead="You're all " bold="set." />
          <rect x="18" y="62" width="236" height="76" rx="10" fill={WARM} stroke={BARK} strokeOpacity="0.35" />
          <g className="cq-check" style={at(T[3] + 0.35)}>
            <circle cx="49" cy="100" r="15" fill={BARK} />
            <path d="M42.5 100.3 l4.3 4.3 l8 -8.6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <text x="75" y="97" fontSize="13.5" fontWeight="700" fill={INK} className="font-display">
            We draw it
          </text>
          <text x="75" y="113" fontSize="10.5" fill={MUTED}>
            and send you its price
          </text>
          <circle cx="226" cy="100" r="14" fill={OAK} />
          <PiPencilSimpleLineFill x="218.5" y="92.5" size={15} color="#fff" />
        </g>
      </g>
    </svg>
  );
}

function Title({ lead, bold }) {
  return (
    <text x="18" y="48" fontSize="17" fill={MUTED} className="font-display">
      {lead}
      <tspan fontWeight="700" fill={INK}>
        {bold}
      </tspan>
    </text>
  );
}

// the pieces' small drawings, about 26×22 over each option's name
const ART = { fill: "none", stroke: OAK_DEEP, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" };
function Nightstand({ cx, y }) {
  return (
    <g transform={`translate(${cx - 9} ${y + 13})`} {...ART}>
      <rect x="0" y="0" width="18" height="17" rx="1" />
      <path d="M0 8.5H18M0 17v4M18 17v4" />
      <path d="M8 4.3h2M8 12.8h2" strokeWidth="1.8" />
    </g>
  );
}
function Desk({ cx, y }) {
  return (
    <g transform={`translate(${cx - 14} ${y + 13})`} {...ART}>
      <path d="M0 1.5H28M1.5 1.5V22M26.5 1.5V22M17 1.5V9H26.5" />
      <path d="M20.5 5.3h2.5" strokeWidth="1.8" />
    </g>
  );
}
function Console({ cx, y }) {
  return (
    <g transform={`translate(${cx - 15} ${y + 15})`} {...ART}>
      <rect x="0" y="0" width="30" height="14" rx="1" />
      <path d="M10 0V14M20 0V14M1.5 14v3H28.5V14" />
      <path d="M8.3 4v2.5M11.7 4v2.5M21.7 4v2.5" strokeWidth="1.6" />
    </g>
  );
}

// a finish's swatch (StartSteps' Swatch), 26×26
function Chip({ f, x, y }) {
  return (
    <svg x={x} y={y} width="26" height="26" viewBox="0 0 44 44">
      <rect x="0.75" y="0.75" width="42.5" height="42.5" rx="9" fill={f.fill} stroke={BARK} strokeOpacity="0.18" strokeWidth="1.5" />
      {f.grain && (
        <g fill="none" stroke={f.grain} strokeWidth="1.1" strokeOpacity="0.7">
          <path d="M8 4 C 10 16, 6 28, 9 40" />
          <path d="M16 3 C 17 12, 14 30, 16.5 41" />
          <path d="M24 3 C 22 16, 26 26, 23 41" />
          <path d="M32 3 C 34 14, 30 30, 33 41" />
          <path d="M16 20 C 20 13, 25 14, 27 23" />
        </g>
      )}
    </svg>
  );
}

// ── Draw it in 3D ──────────────────────────────────────────────────────
// A low console in 3D (fronts true, its depth up to the right), drawn in oak
// lines; a pointer takes its right end and drags it from 54 to 84 inches
// wide, the doors following (one for every 21 inches or so) and its width
// figure with them; then it's built in white oak. In inches; the lines that
// draw themselves keep a steady width from the drawing's scale (`px`): a
// dash on a non-scaling stroke is counted in screen px, and the draw stopped
// part way (as the tile's first drawing found).
const VW = 128;
const VH = 74;
const TALL = 26;
const DEEP = 16;
const FLOOR = 50;
const PLINTH = 3;
const DX = DEEP * 0.55 * Math.cos((35 * Math.PI) / 180);
const DY = -DEEP * 0.55 * Math.sin((35 * Math.PI) / 180);
const FROM = 54;
const TO = 84;
// [ms]: the pointer comes, drags, lets go and leaves; the wood goes on
const TIME = { come: [950, 1450], drag: [1550, 2650], leave: [2850, 3250], wood: 2900 };
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function DrawPicture({ className = "" }) {
  const box = useRef(null);
  const [unit, setUnit] = useState(3);
  const [t, setT] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setUnit(Math.min(r.width / VW, r.height / VH));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const k = now - t0;
      setT(k);
      if (k < DRAW_MS) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const span = ([a, b]) => (t - a) / (b - a);
  const w = FROM + (TO - FROM) * ease(span(TIME.drag));
  const x0 = (VW - w - DX) / 2;
  const top = FLOOR - TALL;
  const n = Math.min(4, Math.max(2, Math.round(w / 21)));
  const dw = w / n;
  const px = (v) => (v / unit).toFixed(3);

  // the pointer: on the right end's middle while it drags
  const gx = x0 + w + DX / 2;
  const gy = top + DY / 2 + (TALL - PLINTH) / 2;
  const come = smooth(span(TIME.come));
  const leave = smooth(span(TIME.leave));
  const cx = gx + 16 * (1 - come) + 14 * leave;
  const cy = gy + 12 * (1 - come) + 10 * leave;
  const seen = come * (1 - leave);
  const held = t >= TIME.drag[0] - 80 && t <= TIME.drag[1] + 120;
  const wood = t >= TIME.wood;

  const front = `M${x0} ${FLOOR - PLINTH}V${top}H${x0 + w}V${FLOOR - PLINTH}`;
  const topFace = `M${x0} ${top}L${x0 + DX} ${top + DY}H${x0 + w + DX}L${x0 + w} ${top}`;
  const side = `M${x0 + w + DX} ${top + DY}V${FLOOR + DY}L${x0 + w} ${FLOOR}`;
  const dimY = FLOOR + 8;
  const s = 1.1;
  const slash = (x, y) => `M${x - s} ${y + s}L${x + s} ${y - s}`;
  const fill = { transition: "opacity 600ms ease-out", opacity: wood ? 1 : 0 };

  return (
    <svg ref={box} viewBox={`0 0 ${VW} ${VH}`} className={`overflow-visible ${className}`} aria-hidden="true">
      {/* built in white oak, once it's the width they want */}
      <g style={fill}>
        <path d={`${topFace}Z`} fill={OAK} fillOpacity="0.55" />
        <path d={`M${x0 + w} ${top}L${x0 + w + DX} ${top + DY}V${FLOOR + DY}L${x0 + w} ${FLOOR}Z`} fill={OAK} fillOpacity="0.32" />
        <rect x={x0} y={top} width={w} height={TALL - PLINTH} fill={OAK} fillOpacity="0.85" />
      </g>
      <g fill="none" stroke={OAK} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M2 ${FLOOR}H${VW - 2}`} pathLength="1" className="ct-line opacity-30" strokeWidth={px(1)} />
        <rect x={x0 + 0.6} y={FLOOR - PLINTH} width={w - 1.2} height={PLINTH} fill={OAK} fillOpacity="0.4" stroke="none" className="ct-fill" />
        <path d={front} pathLength="1" className="ct-line" strokeWidth={px(1.4)} />
        <path d={topFace} pathLength="1" className="ct-line" strokeWidth={px(1.2)} style={{ "--k": 1 }} />
        <path d={side} pathLength="1" className="ct-line" strokeWidth={px(1.2)} style={{ "--k": 2 }} />
        {Array.from({ length: n - 1 }, (_, i) => (
          <path key={i} d={`M${x0 + dw * (i + 1)} ${top + 0.8}V${FLOOR - PLINTH}`} pathLength="1" className="ct-line opacity-80" strokeWidth={px(1)} style={{ "--k": i + 3 }} />
        ))}
        {/* a pull on each door, near the middle of the run */}
        <g className="ct-fill" stroke={wood ? BARK : OAK} strokeWidth={px(1.6)}>
          {Array.from({ length: n }, (_, i) => {
            const px0 = x0 + dw * i + (i < n / 2 ? dw - 3 : 3);
            return <path key={i} d={`M${px0} ${top + 5}v4`} />;
          })}
        </g>
        {/* its width: extension lines, the line, a slash at each end */}
        <g className="ct-dim">
          <path d={`M${x0} ${FLOOR + 1.5}V${dimY + 1.6}M${x0 + w} ${FLOOR + 1.5}V${dimY + 1.6}`} className="opacity-60" strokeWidth={px(1)} />
          <path d={`M${x0} ${dimY}H${x0 + w}`} strokeWidth={px(1)} />
          <path d={`${slash(x0, dimY)}${slash(x0 + w, dimY)}`} strokeWidth={px(1.8)} />
        </g>
      </g>
      {/* the end being dragged, as the planner marks what's picked */}
      <circle cx={gx} cy={gy} r={px(4.5)} fill={PICKED} stroke="#fff" strokeWidth={px(1.5)} style={{ opacity: held ? 1 : 0, transition: "opacity 200ms" }} />
      <path
        d="M0 0 L0 15.5 L4.2 11.8 L7.2 18.4 L9.8 17.2 L6.9 10.8 L12.4 10.6 Z"
        transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${(0.95 / unit).toFixed(3)})`}
        fill="#fff"
        stroke={INK}
        strokeWidth="1.3"
        strokeLinejoin="round"
        style={{ opacity: seen }}
      />
      {/* the figure on the line, on the panel's own color */}
      <text
        x={x0 + w / 2}
        y={dimY}
        dy="0.36em"
        textAnchor="middle"
        fontSize={px(12)}
        fontWeight="600"
        fill={OAK}
        stroke={GROUND}
        strokeWidth={px(9)}
        paintOrder="stroke"
        className="ct-figure font-display tabular-nums"
      >
        {Math.round(w)} in
      </text>
    </svg>
  );
}
