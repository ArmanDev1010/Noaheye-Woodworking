"use client";

import { useEffect, useRef } from "react";
import { PiPencilSimpleLine } from "react-icons/pi";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";

// The shop's wide banner, after every piece (12-23; redone the same day, the
// user: "this banner should be not this tall… the half of the height… I
// dont like that you put an image as a background. Be creative. Like looking
// at this I would not know what this is. Just make sure this banner is not
// just a bigger version of the one we have in the "Every piece" section").
// Edge to edge on drawing paper, about half as tall as the photo banner was
// (320-380px from 900px):
// the words and "Design your own custom piece" (a pencil in its circle; it
// does nothing yet), and across the rest the way a piece of their own goes,
// one stage after another: their rough sketch, our measured drawing, and
// the piece made in our shop, in walnut. Once a third of it is in view the
// words come up, the sketch scribbles itself, the drawing draws itself with
// its measurements, then the piece is built (.custom-banner in globals.css;
// it plays with Reduce Motion on too, as the site's other drawings).

export default function CustomBanner() {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.dataset.in = "go";
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} data-in="wait" className={`custom-banner relative isolate overflow-hidden bg-stone ${EDGE}`} aria-labelledby="custom-banner-title">
      {/* drawing paper, fading out toward the words */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgb(42_33_27/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(42_33_27/0.05)_1px,transparent_1px)] bg-[size:24px_24px] bg-[position:center_center] [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_70%,transparent)] 900:[mask-image:linear-gradient(90deg,transparent_18%,#000_48%,#000_92%,transparent)]"
      />
      <noscript
        dangerouslySetInnerHTML={{
          __html: "<style>.custom-banner .cb-rise,.custom-banner .cb-fade,.custom-banner .cb-build{opacity:1!important}.custom-banner .cb-line{stroke-dashoffset:0!important}</style>",
        }}
      />
      <div
        className={`${WRAP} grid items-center gap-y-6 py-11 [grid-template-areas:'words'_'stages'_'cta'] 700:py-14 900:h-[clamp(320px,23vw,380px)] 900:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] 1280:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] 900:content-center 900:gap-x-10 900:gap-y-6 900:py-0 900:[grid-template-areas:'words_stages'_'cta_stages'] 1440:gap-x-16`}
      >
        <div className="[grid-area:words] 900:self-end">
          <h2
            id="custom-banner-title"
            className="cb-rise pointer-events-none text-balance font-title text-[length:min(8.6vw,34px)] font-[450] leading-[1.1] tracking-[-0.012em] text-ink 700:text-[38px] 1440:text-[44px]"
          >
            Have something else in mind?
          </h2>
          <p className="cb-rise pointer-events-none mt-3 max-w-[30em] text-pretty text-[16px] leading-[1.6] text-ink/75 700:text-[17px]" style={{ "--d": "0.08s" }}>
            Send us a sketch, a photo or just its size. We draw it, price it and build it in our Los Angeles shop.
          </p>
        </div>
        <div className="cb-rise [grid-area:cta] 900:self-start" style={{ "--d": "0.16s" }}>
          <PillButton look="bark" size="sm" icon={PiPencilSimpleLine} className="max-550:w-full max-550:justify-between">
            <span className="max-550:hidden 900:max-1080:hidden">Design your own custom piece</span>
            <span className="hidden max-550:inline 900:max-1080:inline">Design your own</span>
          </PillButton>
        </div>

        {/* the three in one drawing, so the arrows meet each stage's middle;
            their names under them on the same columns */}
        <div className="pointer-events-none [grid-area:stages]">
          <svg viewBox="0 0 448 72" className="block h-auto w-full overflow-visible" aria-hidden="true">
            <Sketch />
            <Arrow x={130} d={1.4} />
            <g transform="translate(160 0)">
              <Drawing />
            </g>
            <Arrow x={290} d={2.75} />
            <g transform="translate(320 0)">
              <Piece />
            </g>
          </svg>
          <ol className="mt-2 grid grid-cols-[128fr_32fr_128fr_32fr_128fr] text-center font-display text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink/70 550:text-[11.5px] 550:tracking-[0.12em] 1440:text-[12px]">
            {STAGES.map(([name, d], i) => (
              <li key={name} className="cb-fade" style={{ gridColumn: i * 2 + 1, "--d": `${d}s` }}>
                {name}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

// the stages' names, and when each comes
const STAGES = [
  ["Your sketch", 0.3],
  ["Our drawing", 1.65],
  ["Made in our shop", 2.95],
];

function Arrow({ x, d }) {
  return (
    <path
      d={`M${x} 36H${x + 22}M${x + 17} 31.5L${x + 22} 36L${x + 17} 40.5`}
      fill="none"
      stroke="#8a6236"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength="1"
      className="cb-line"
      style={{ "--d": `${d}s`, "--dur": "0.35s" }}
    />
  );
}

// the same sideboard all three times, in inches at 0.82 a unit: 72″ wide,
// 30″ tall on 6″ legs, four doors
const X0 = 16;
const X1 = 104;
const TOP = 18;
const BODY = 47.3;
const FLOOR = 54.6;
const DOORS = [16, 38, 60, 82, 104];
const LEGS = [19.5, 100.5];
const INK = "#2a211b";
const LEAD = "#6e6256";

// theirs: loose pencil, lines running past the corners, and a note
function Sketch() {
  const lines = [
    "M12.5 18.6 L107.6 17.7",
    "M14.3 16.2 L13.5 49.6",
    "M105.6 15.9 L106.7 49.1",
    "M11.8 47.9 L108.4 48.6",
    "M14 21.6 L105.2 20.9",
    "M37.4 21.3 L38.2 47.6",
    "M60.6 21.2 L59.7 47.9",
    "M83.1 20.8 L83.9 48",
    "M18.6 48.6 L17.9 56.4",
    "M101.8 48.9 L102.9 56.2",
    "M33.8 25.4 L34.1 30.6",
    "M42.1 25.2 L41.8 30.9",
    "M79.6 25.1 L79.9 30.4",
    "M87.6 25.3 L87.2 30.8",
  ];
  return (
    <g fill="none" stroke={LEAD} strokeWidth="0.9" strokeLinecap="round">
      {lines.map((p, i) => (
        <path key={i} d={p} pathLength="1" className="cb-line" style={{ "--d": `${0.3 + i * 0.06}s`, "--dur": "0.4s" }} />
      ))}
      {/* "about 6 ft?" with its arrow, over the top */}
      <path d="M22 11.6 C 40 6.4, 82 6.2, 99 11.2 M95.8 8.8 L99.2 11.2 L95.4 12.9" pathLength="1" className="cb-line" style={{ "--d": "1.05s", "--dur": "0.35s" }} />
      <text x="60" y="4.6" textAnchor="middle" fontSize="7.2" fill={LEAD} stroke="none" className="cb-fade font-title italic" style={{ "--d": "1.2s" }}>
        about 6 ft?
      </text>
    </g>
  );
}

// ours: the front measured, every line where it'll be cut
function Drawing() {
  const s = 1.3;
  const slash = (x, y) => `M${x - s} ${y + s}L${x + s} ${y - s}`;
  const parts = [
    `M${X0} ${BODY}V${TOP}H${X1}V${BODY}Z`,
    `M${X0} ${TOP + 1.5}H${X1}`,
    ...DOORS.slice(1, -1).map((x) => `M${x} ${TOP + 1.5}V${BODY}`),
    ...LEGS.map((x) => `M${x - 1.2} ${BODY}L${x - 0.6} ${FLOOR}H${x + 0.6}L${x + 1.2} ${BODY}`),
    `M${DOORS[1] - 2.6} ${TOP + 5}v5.5M${DOORS[1] + 2.6} ${TOP + 5}v5.5M${DOORS[3] - 2.6} ${TOP + 5}v5.5M${DOORS[3] + 2.6} ${TOP + 5}v5.5`,
  ];
  const wy = FLOOR + 7;
  const hx = X1 + 8;
  return (
    <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
      {parts.map((p, i) => (
        <path key={i} d={p} strokeWidth={i ? 0.6 : 0.85} pathLength="1" className="cb-line" style={{ "--d": `${1.65 + i * 0.07}s`, "--dur": "0.5s" }} />
      ))}
      {/* its width and its height */}
      <g className="cb-fade" stroke="#8a6236" strokeWidth="0.5" style={{ "--d": "2.35s" }}>
        <path d={`M${X0} ${FLOOR + 1.5}V${wy + 1.8}M${X1} ${FLOOR + 1.5}V${wy + 1.8}M${X0} ${wy}H${X1}M${X1 + 1.5} ${TOP}H${hx + 1.8}M${X1 + 1.5} ${FLOOR}H${hx + 1.8}M${hx} ${TOP}V${FLOOR}`} />
        <path d={`${slash(X0, wy)}${slash(X1, wy)}${slash(hx, TOP)}${slash(hx, FLOOR)}`} strokeWidth="0.9" />
        <text x={(X0 + X1) / 2} y={wy} dy="0.35em" textAnchor="middle" fontSize="6.4" fontWeight="600" fill="#8a6236" stroke="#f4f4f4" strokeWidth="3" paintOrder="stroke" className="font-display">
          72″
        </text>
        <text x={hx} y={(TOP + FLOOR) / 2} dy="0.35em" textAnchor="middle" fontSize="6.4" fontWeight="600" fill="#8a6236" stroke="#f4f4f4" strokeWidth="3" paintOrder="stroke" className="font-display">
          30″
        </text>
      </g>
    </g>
  );
}

// the piece: walnut, a lighter top, black legs, brass pulls
function Piece() {
  const walnut = "#6f4b31";
  const grain = "#4f321f";
  return (
    <g className="cb-build" style={{ "--d": "2.95s" }}>
      <ellipse cx="60" cy={FLOOR + 0.4} rx="50" ry="2.2" fill={INK} opacity="0.13" />
      {LEGS.map((x) => (
        <path key={x} d={`M${x - 1.2} ${BODY}L${x - 0.6} ${FLOOR}H${x + 0.6}L${x + 1.2} ${BODY}Z`} fill="#1f1c1a" />
      ))}
      <rect x={X0} y={TOP} width={X1 - X0} height={BODY - TOP} fill={walnut} />
      <rect x={X0} y={TOP} width={X1 - X0} height="1.5" fill="#7d573a" />
      <g fill="none" stroke={grain} strokeWidth="0.35" strokeOpacity="0.55">
        {DOORS.slice(0, -1).map((x, i) => (
          <path key={i} d={`M${x + 5} ${TOP + 3} C ${x + 7} ${TOP + 12}, ${x + 3} ${TOP + 20}, ${x + 6} ${BODY - 1} M${x + 13} ${TOP + 2.5} C ${x + 14} ${TOP + 14}, ${x + 11.5} ${TOP + 22}, ${x + 14} ${BODY - 1}`} />
        ))}
      </g>
      <g stroke={grain} strokeWidth="0.55">
        {DOORS.slice(1, -1).map((x) => (
          <path key={x} d={`M${x} ${TOP + 1.5}V${BODY}`} />
        ))}
      </g>
      <g stroke="#c9a46a" strokeWidth="1.1" strokeLinecap="round" className="cb-fade" style={{ "--d": "3.3s" }}>
        <path d={`M${DOORS[1] - 2.6} ${TOP + 5}v5.5M${DOORS[1] + 2.6} ${TOP + 5}v5.5M${DOORS[3] - 2.6} ${TOP + 5}v5.5M${DOORS[3] + 2.6} ${TOP + 5}v5.5`} />
      </g>
    </g>
  );
}
