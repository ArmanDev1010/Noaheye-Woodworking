import Reveal from "@/components/UI/Reveal";
import { H2, Lede, SECTION, SectionLabel, WRAP } from "@/components/UI/parts";
import { BUSINESS } from "@/data/business";

// A 4×8 sheet with one base cabinet's parts nested on it, in inches: the
// router traces each, then it fills with wood (globals.css: .cut, .part).
// An illustration of how a CNC shop cuts, not a real cut list.
const PARTS = [
  { x: 1, y: 1, w: 34, h: 22.5, label: "Side" },
  { x: 1, y: 24.5, w: 34, h: 22.5, label: "Side" },
  { x: 36, y: 1, w: 23, h: 22.5, label: "Bottom" },
  { x: 36, y: 24.5, w: 23, h: 10.5, label: "Shelf" },
  { x: 36, y: 36, w: 23, h: 11, label: "Shelf" },
  { x: 60, y: 1, w: 16, h: 30, label: "Door" },
  { x: 77, y: 1, w: 16, h: 30, label: "Door" },
  { x: 60, y: 32, w: 33, h: 6.5, label: "Drawer front" },
  { x: 60, y: 39.5, w: 33, h: 7.5, label: "Drawer front" },
];

const POINTS = [
  { title: `${BUSINESS.yearsExperience} years`, text: "of woodworking experience." },
  { title: "Cut on our CNC", text: "Every part is cut by machine from the final drawings." },
  { title: "Seen before it's cut", text: "You see your cabinets in 3D before a single sheet is cut." },
  { title: "Measured by us", text: "We measure the room ourselves, free, before the final drawings." },
];

function Sheet() {
  return (
    <svg viewBox="0 0 106 64" className="block w-full" role="img" aria-label="A 4 by 8 foot sheet with the parts of one cabinet nested on it, being cut">
      {/* the sheet's sizes, as dimensions */}
      <g className="text-white/45" stroke="currentColor" strokeWidth="0.2" fill="none">
        <path d="M8 5h96M8 3.6v2.8M104 3.6v2.8" />
        <path d="M3.5 10v48M2.1 10h2.8M2.1 58h2.8" />
      </g>
      <g fill="currentColor" className="font-cond text-white/60" fontSize="2.6" fontWeight="600" textAnchor="middle">
        <rect x="49.5" y="3.4" width="9" height="3.2" className="fill-char" />
        <text x="56" y="6" fill="currentColor">
          96″
        </text>
        <rect x="2" y="30.5" width="3" height="7" className="fill-char" />
        <text x="3.5" y="34" transform="rotate(-90 3.5 34)" dominantBaseline="middle" fill="currentColor">
          48″
        </text>
      </g>

      <g transform="translate(8 10)">
        <rect width="96" height="48" rx="0.6" className="fill-[#262320] stroke-white/15" strokeWidth="0.2" />
        {PARTS.map((p, i) => (
          <g key={`${p.label}-${i}`}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="0.3" className="part fill-wood" style={{ "--i": i }} />
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="0.3" className="part fill-[url(#grain)]" style={{ "--i": i }} />
            <path
              d={`M${p.x} ${p.y}h${p.w}v${p.h}h${-p.w}z`}
              pathLength="1"
              className="cut stroke-red-hot"
              fill="none"
              strokeWidth="0.45"
              strokeLinejoin="round"
              style={{ "--i": i }}
            />
            <text
              x={p.x + p.w / 2}
              y={p.y + p.h / 2}
              className="part fill-ink/70 font-cond"
              fontSize={p.h < 9 ? 2.2 : 2.6}
              fontWeight="600"
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ "--i": i }}
            >
              {p.label.toUpperCase()}
            </text>
          </g>
        ))}
      </g>
      <defs>
        <pattern id="grain" width="8" height="2" patternUnits="userSpaceOnUse">
          <path d="M0 0.6h8M0 1.5h8" stroke="#8a6a44" strokeOpacity="0.16" strokeWidth="0.12" />
        </pattern>
      </defs>
    </svg>
  );
}

export default function Shop() {
  return (
    <section id="shop" className={`${SECTION} overflow-clip bg-coal text-white`}>
      <div className={`${WRAP} grid gap-14 1080:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] 1080:items-center 1080:gap-16`}>
        <Reveal>
          <SectionLabel n="04" dark>
            Our shop
          </SectionLabel>
          <H2>Made in our own CNC shop.</H2>
          <Lede dark>We cut the parts on our own CNC and build your cabinets in our own shop, after you&apos;ve seen them in 3D.</Lede>
          <dl className="mt-10 grid gap-x-8 gap-y-7 550:grid-cols-2">
            {POINTS.map((p) => (
              <div key={p.title} className="pointer-events-none border-t border-white/12 pt-5">
                <dt className="font-head text-[18px] font-bold">{p.title}</dt>
                <dd className="mt-1.5 text-[15.5px] leading-relaxed text-white/62">{p.text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={120} className="rounded-[22px] border border-white/10 bg-char p-4 550:p-7">
          <Sheet />
          <p className="pointer-events-none mt-4 flex items-center gap-2.5 font-cond text-[14px] font-medium tracking-[0.06em] text-white/50">
            <span className="h-1.5 w-1.5 rounded-full bg-red-hot" />
            One 4×8 sheet, nested with the parts of a base cabinet
          </p>
        </Reveal>
      </div>
    </section>
  );
}
