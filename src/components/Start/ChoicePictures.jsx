"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { PiBathtub, PiCoatHanger, PiPhoneFill } from "react-icons/pi";
import { TbToolsKitchen2 } from "react-icons/tb";
import { FINISHES } from "@/data/start";

// The choice's two pictures (Start/StartDialog, 12-16). The user: once the
// questions build their room in 3D, "I dont us to have 2 images of 3d
// kitchen it would be confusing. Think of something creative". So each shows
// what that way is like to do, in its own look: the questions as their own
// cards being answered one after another (the form's titles, options and
// check), the planner as its own plan being drawn (his dark walls, the
// terracotta corner dots, the white measurement tags, numbered cabinets, an
// island dragged into place). Played once as the choice opens and again
// when pointed at; the CSS is the .cq-* / .cp-* part of globals.css
// (Reduce Motion: fades, the drag shorter).

// Replays the picture (a new key) when pointed at with a mouse, once its
// play is over.
export function useReplay(ms) {
  const [key, setKey] = useState(0);
  const at = useRef(0);
  // the first play starts as the choice opens
  useEffect(() => {
    at.current = performance.now();
  }, []);
  const replay = useCallback(
    (e) => {
      if (e?.pointerType && e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - at.current < ms) return;
      at.current = now;
      setKey((k) => k + 1);
    },
    [ms],
  );
  return [key, replay];
}

const T = [0.25, 1.5, 2.75, 4]; // when each question comes in
export const QUESTIONS_MS = 4600;
export const PLAN_MS = 5000;

const INK = "#2a211b";
const MUTED = "#6e6256";
const BARK = "#4b3c30";
const OAK_DEEP = "#8a6236";
const EDGE = "#e2dbd0";
const WARM = "#f7f1e8";

const at = (s) => ({ "--d": `${s}s` });

// ── The questions ──────────────────────────────────────────────────────
// A stack of question cards; the front one is answered, slides away, and
// the next comes in, as the form does; the last one says what happens next.
export function QuestionsPicture({ className = "" }) {
  const uid = useId().replace(/:/g, "");
  const box = { x: 18, y: 62, w: 74.67, h: 76, gap: 6 };
  const cols = [0, 1, 2].map((k) => box.x + k * (box.w + box.gap));
  const woods = ["walnut", "oak", "white"].map((s) => FINISHES.find((f) => f.slug === s));
  const steps = [
    {
      lead: "What are we ",
      bold: "building?",
      pick: 0,
      options: [
        { name: "Kitchen", art: (cx, y) => <TbToolsKitchen2 x={cx - 12} y={y + 13} size={24} color={OAK_DEEP} /> },
        { name: "Vanity", art: (cx, y) => <PiBathtub x={cx - 12} y={y + 13} size={24} color={OAK_DEEP} /> },
        { name: "Closet", art: (cx, y) => <PiCoatHanger x={cx - 12} y={y + 13} size={24} color={OAK_DEEP} /> },
      ],
    },
    {
      lead: "Pick your ",
      bold: "door style.",
      pick: 1,
      options: ["slab", "shaker", "gola"].map((s, i) => ({
        name: ["Flat slab", "Shaker", "Handleless"][i],
        art: (cx, y) => <Doors style={s} x={cx - 17} y={y + 12} />,
      })),
    },
    {
      lead: "Choose your ",
      bold: "finish.",
      pick: 1,
      options: woods.map((f) => ({ name: f.title, art: (cx, y) => <Chip f={f} x={cx - 13} y={y + 11} /> })),
    },
  ];

  return (
    <svg viewBox="52 14 296 194" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <filter id={`${uid}-lift`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor={INK} floodOpacity="0.13" />
        </filter>
      </defs>
      {/* the questions still to come, behind */}
      <rect x="92" y="22" width="216" height="160" rx="14" fill="#fff" stroke={EDGE} opacity="0.55" />
      <rect x="78" y="31" width="244" height="160" rx="14" fill="#fff" stroke={EDGE} opacity="0.85" />

      <g transform="translate(64 40)">
        <rect width="272" height="160" rx="14" fill="#fff" stroke={EDGE} filter={`url(#${uid}-lift)`} />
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
            {s.options.map((o, k) => {
              const x = cols[k];
              const cx = x + box.w / 2;
              const on = k === s.pick;
              return (
                <g key={k}>
                  <rect x={x} y={box.y} width={box.w} height={box.h} rx="10" fill="#fff" stroke={EDGE} />
                  {on && (
                    <rect
                      x={x}
                      y={box.y}
                      width={box.w}
                      height={box.h}
                      rx="10"
                      fill={WARM}
                      stroke={BARK}
                      strokeOpacity="0.7"
                      className="cq-pick"
                      style={at(T[i] + 0.6)}
                    />
                  )}
                  {o.art(cx, box.y)}
                  <text x={cx} y={box.y + 60} textAnchor="middle" fontSize="10" fontWeight="600" fill={INK} className="font-display">
                    {o.name}
                  </text>
                  <circle cx={x + box.w - 9} cy={box.y + 9} r="4.5" fill="#fff" stroke={BARK} strokeOpacity="0.3" />
                  {on && (
                    <g className="cq-check" style={at(T[i] + 0.6)}>
                      <circle cx={x + box.w - 9} cy={box.y + 9} r="5" fill={BARK} />
                      <path
                        d={`M${x + box.w - 11.2} ${box.y + 9.1} l1.6 1.6 l3 -3.2`}
                        fill="none"
                        stroke="#fff"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        ))}

        {/* then: we call you */}
        <g className="cq-last" style={at(T[3])}>
          <Title lead="You're all " bold="set." />
          <rect x="18" y="62" width="236" height="76" rx="10" fill={WARM} stroke={BARK} strokeOpacity="0.35" />
          <g className="cq-check" style={at(T[3] + 0.35)}>
            <circle cx="49" cy="100" r="15" fill={BARK} />
            <path d="M42.5 100.3 l4.3 4.3 l8 -8.6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <text x="75" y="97" fontSize="13.5" fontWeight="700" fill={INK} className="font-display">
            We call you
          </text>
          <text x="75" y="113" fontSize="10.5" fill={MUTED}>
            to talk it through
          </text>
          <circle cx="226" cy="100" r="14" fill="#cba571" />
          <PiPhoneFill x="218.5" y="92.5" size={15} color="#fff" />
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

// the form's door drawings (StartSteps' DoorIcon), 34×23
function Doors({ style, x, y }) {
  const gola = style === "gola";
  return (
    <svg x={x} y={y} width="34" height="23.4" viewBox="0 0 64 44" fill="none" stroke={BARK} strokeWidth="2">
      <rect x="8" y={gola ? 7 : 3} width="22" height={gola ? 34 : 38} rx="1.5" fill="rgb(203 165 113 / 0.35)" />
      <rect x="34" y={gola ? 7 : 3} width="22" height={gola ? 34 : 38} rx="1.5" fill="rgb(203 165 113 / 0.35)" />
      {style === "shaker" && (
        <>
          <rect x="12.5" y="7.5" width="13" height="29" />
          <rect x="38.5" y="7.5" width="13" height="29" />
        </>
      )}
      {gola ? <rect x="8" y="2" width="48" height="3" fill={BARK} stroke="none" /> : <path d="M26.5 13 v 9 M37.5 13 v 9" strokeWidth="2.8" strokeLinecap="round" />}
    </svg>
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

// ── The planner ────────────────────────────────────────────────────────
// Its plan view, drawn as a customer would: the walls go round with their
// corner dots and measurements, the cabinets go in along them, numbered,
// and an island is dragged into the middle, picked (his terracotta).
const ROOM = { x: 112, y: 30, w: 176, h: 148 };
const IN = 2.5; // half the wall
const DEEP = 22; // 24″ deep cabinets at this scale
const TOP = [
  { w: 22, label: "#1", in: 24 },
  { w: 33, label: "REF", steel: true, in: 36 },
  { w: 16.5, label: "#3", in: 18 },
  { w: 33, label: "SINK", in: 36 },
  { w: 22, label: "#5", in: 24 },
  { w: 22.5, label: "#6", in: 24 },
];
const SIDE = [
  { h: 22, label: "#7" },
  { h: 33, label: "#8" },
  { h: 22, label: "#9" },
  { h: 22, label: "#10" },
];
const ISLAND = { cx: 189, cy: 128, w: 88, h: 38, parts: [22, 33, 33] };

export function PlannerPicture({ className = "" }) {
  const x0 = ROOM.x + IN;
  const y0 = ROOM.y + IN;
  let x = x0;
  const top = TOP.map((c) => {
    const at = x;
    x += c.w;
    return { ...c, x: at };
  });
  const sideX = x; // the right run stands against the right wall
  let y = y0;
  const side = SIDE.map((c) => {
    const at = y;
    y += c.h;
    return { ...c, y: at };
  });
  const sink = top.find((c) => c.label === "SINK");

  return (
    <svg viewBox="52 0 296 192" className={`overflow-visible ${className}`} aria-hidden="true">
      {/* the floor, then the walls drawn round from the top left */}
      <rect x={ROOM.x} y={ROOM.y} width={ROOM.w} height={ROOM.h} fill="#fff" className="cp-fade" style={at(0.15)} />
      <path
        d={`M${ROOM.x} ${ROOM.y} H${ROOM.x + ROOM.w} V${ROOM.y + ROOM.h} H${ROOM.x} Z`}
        pathLength="1"
        fill="none"
        stroke={INK}
        strokeWidth="5"
        strokeLinecap="square"
        className="cp-draw"
        style={at(0.3)}
      />
      {/* the window over the sink */}
      <line x1={sink.x + 3} y1={ROOM.y} x2={sink.x + sink.w - 3} y2={ROOM.y} stroke="#8fb3d1" strokeWidth="3" className="cp-fade" style={at(1.3)} />

      {/* the cabinets, along the top wall, then down the right one */}
      {top.map((c, i) => (
        <Cabinet key={c.label} x={c.x} y={y0} w={c.w} h={DEEP} label={c.label} steel={c.steel} d={1.35 + i * 0.13} />
      ))}
      {side.map((c, i) => (
        <Cabinet key={c.label} x={sideX} y={c.y} w={ROOM.x + ROOM.w - IN - sideX} h={c.h} label={c.label} d={2.15 + i * 0.13} />
      ))}

      {/* his measurements under the run */}
      <g className="cp-fade" style={at(2.55)} stroke={MUTED} strokeWidth="0.6" opacity="0.8">
        <line x1={x0} y1={y0 + DEEP + 8} x2={sideX} y2={y0 + DEEP + 8} />
        {[...top.map((c) => c.x), sideX].map((t) => (
          <line key={t} x1={t} y1={y0 + DEEP + 5} x2={t} y2={y0 + DEEP + 11} />
        ))}
        {top.map((c) => (
          <text key={c.label} x={c.x + c.w / 2} y={y0 + DEEP + 18} textAnchor="middle" fontSize="6.5" fontWeight="600" fill={MUTED} stroke="none" className="font-display">
            {c.in}
          </text>
        ))}
      </g>

      {/* the corner dots and the walls' lengths */}
      {[
        [ROOM.x, ROOM.y],
        [ROOM.x + ROOM.w, ROOM.y],
        [ROOM.x + ROOM.w, ROOM.y + ROOM.h],
        [ROOM.x, ROOM.y + ROOM.h],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="5.5" fill="#b5492c" stroke="#fff" strokeWidth="2" className="cp-pop" style={at(0.3 + i * 0.25)} />
      ))}
      <Tag x={ROOM.x + ROOM.w / 2} y={ROOM.y - 16} text="16′ 0″" d={1.15} />
      <Tag x={ROOM.x - 28} y={ROOM.y + ROOM.h / 2} text="13′ 6″" d={1.25} />

      {/* the island, picked up and dragged into the middle */}
      <g className="cp-drag" style={at(3.3)}>
        <g className="cp-fade" style={at(3.1)} transform={`translate(${ISLAND.cx} ${ISLAND.cy})`}>
          <Island />
        </g>
        {/* (a CSS transform would replace the attribute: one each) */}
        <g transform={`translate(${ISLAND.cx + 18} ${ISLAND.cy + 8})`}>
          <path
            d="M0 0 L0 15.5 L4.2 11.8 L7.2 18.4 L9.8 17.2 L6.9 10.8 L12.4 10.6 Z"
            fill={INK}
            stroke="#fff"
            strokeWidth="1.3"
            strokeLinejoin="round"
            className="cp-cursor"
            style={at(2.6)}
          />
        </g>
      </g>
    </svg>
  );
}

function Cabinet({ x, y, w, h, label, steel, d }) {
  return (
    <g className="cp-drop" style={at(d)}>
      <rect x={x} y={y} width={w} height={h} fill={steel ? "#cfd4d8" : "#e4ddd3"} stroke={MUTED} strokeWidth="0.9" />
      <text x={x + w / 2} y={y + h / 2 + 2.8} textAnchor="middle" fontSize="7.5" fontWeight="700" fill={INK} fillOpacity="0.8" className="font-display">
        {label}
      </text>
    </g>
  );
}

function Island() {
  const { w, h, parts } = ISLAND;
  let x = -w / 2;
  return (
    <>
      <rect x={-w / 2} y={-h / 2} width={w} height={h / 2} fill="#f6f4f1" stroke="#9a9087" strokeWidth="0.8" strokeDasharray="3 2" />
      <text x="0" y={-h / 4 + 2.4} textAnchor="middle" fontSize="6.5" letterSpacing="1.2" fill="#9a9087" className="font-display">
        BACK
      </text>
      {parts.map((pw, i) => {
        const at = x;
        x += pw;
        return (
          <g key={i}>
            <rect x={at} y="0" width={pw} height={h / 2} fill="#e4ddd3" stroke={MUTED} strokeWidth="0.9" />
            <text x={at + pw / 2} y={h / 4 + 2.8} textAnchor="middle" fontSize="7.5" fontWeight="700" fill={INK} fillOpacity="0.8" className="font-display">
              #{11 + i}
            </text>
          </g>
        );
      })}
      {/* picked: his terracotta outline */}
      <rect x={-w / 2 - 2.5} y={-h / 2 - 2.5} width={w + 5} height={h + 5} rx="2" fill="none" stroke="#b5492c" strokeWidth="1.6" />
    </>
  );
}

function Tag({ x, y, text, d }) {
  return (
    <g className="cp-pop" style={at(d)}>
      <rect x={x - 22} y={y - 8} width="44" height="16" rx="8" fill="#fff" stroke="#dcdcdc" />
      <text x={x} y={y + 3.4} textAnchor="middle" fontSize="9.5" fontWeight="600" fill={INK} className="font-display">
        {text}
      </text>
    </g>
  );
}
