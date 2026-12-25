import { FRONT_T, LEG, cabinetParts } from "@/lib/cabinets/geometry";
import { inches } from "@/lib/cabinets/pricing";

// "Its size": the cabinet drawn flat, as it is built, with its measures, at
// the size picked (the user, 12-25: "alongside those cabinet pages we would
// also have their sizes like you already did"). The front, with each door's
// hinge side shown the way a plan shows a swing, and the side. Both come from
// the same parts as the 3D cabinet (lib/cabinets/geometry), so they agree.
// Server-renderable: no state.

const S = 10; // units to the inch
const INK = "#2a211b";
const MUTED = "#6e6256";

// `sub`: a word under a vertical measure's figure ("box", "with legs"), set from
// the figure itself so the two can't collide (12-25, the user's screenshot:
// "with legs" printed over 34¼″, the right measure's figure sits at the middle
// of its own span, which isn't the box's middle)
function Dim({ x1, y1, x2, y2, label, sub, side = "below", off = 0 }) {
  // a measure with its end ticks, the figure beside it
  const horizontal = y1 === y2;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g stroke={INK} strokeWidth="1.1" fill="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {horizontal ? (
        <>
          <line x1={x1} y1={y1 - 7} x2={x1} y2={y1 + 7} />
          <line x1={x2} y1={y2 - 7} x2={x2} y2={y2 + 7} />
          <line x1={x1 - 4} y1={y1 + 4} x2={x1 + 4} y2={y1 - 4} strokeWidth="1.6" />
          <line x1={x2 - 4} y1={y2 + 4} x2={x2 + 4} y2={y2 - 4} strokeWidth="1.6" />
        </>
      ) : (
        <>
          <line x1={x1 - 7} y1={y1} x2={x1 + 7} y2={y1} />
          <line x1={x2 - 7} y1={y2} x2={x2 + 7} y2={y2} />
          <line x1={x1 - 4} y1={y1 + 4} x2={x1 + 4} y2={y1 - 4} strokeWidth="1.6" />
          <line x1={x2 - 4} y1={y2 + 4} x2={x2 + 4} y2={y2 - 4} strokeWidth="1.6" />
        </>
      )}
      <text
        x={horizontal ? mx : mx + (side === "right" ? 12 : -12) + off}
        y={horizontal ? my + (side === "above" ? -10 : 24) : my}
        textAnchor={horizontal ? "middle" : side === "right" ? "start" : "end"}
        dominantBaseline={horizontal ? "auto" : "middle"}
        fill={INK}
        stroke="none"
        fontSize="17"
        fontWeight="600"
        fontFamily="var(--font-montserrat), system-ui, sans-serif"
      >
        {label}
      </text>
      {sub && !horizontal && (
        <text
          x={mx + (side === "right" ? 12 : -12) + off}
          y={my + 24}
          textAnchor={side === "right" ? "start" : "end"}
          dominantBaseline="middle"
          fill={MUTED}
          stroke="none"
          fontSize="14"
          fontWeight="500"
          fontFamily="var(--font-montserrat), system-ui, sans-serif"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

export default function CabinetDrawing({ cabinet, cfg, tone = "#d9c9ae" }) {
  const P = cabinetParts(cabinet.layout, { w: cfg.w, h: cfg.h, d: cfg.d });
  const { w, h, d } = cfg;
  const top = (cfg.h + LEG) * S;

  // ── front ──
  const fm = 124; // left and right room for the measures
  const fw = w * S;
  const FW = fw + fm * 2;
  const FH = top + 100;
  const fx = (x) => fm + (x + w / 2) * S;
  const fy = (y) => 26 + (cfg.h + LEG - y) * S;
  const floor = fy(0);

  // ── side ──
  const sm = 40;
  const sw = d * S;
  const SW = sw + sm * 2 + 70;
  const sx = (z) => sm + (z + d / 2) * S;

  const tag = (txt, x, y, anchor = "middle") => (
    <text x={x} y={y} textAnchor={anchor} fill={MUTED} fontSize="14" fontFamily="var(--font-montserrat), system-ui, sans-serif" fontWeight="500">
      {txt}
    </text>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-x-6 gap-y-7 550:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)]">
      <svg viewBox={`0 0 ${FW} ${FH}`} role="img" aria-label={`Front of the cabinet: ${inches(w)} wide, ${inches(h)} high without its legs, ${inches(h + LEG)} with them.`} className="pointer-events-none h-auto w-full">
        <line x1="8" y1={floor} x2={FW - 8} y2={floor} stroke={INK} strokeWidth="1.2" />
        {/* legs */}
        {P.legs
          .filter((l) => l.z > 0)
          .map((l) => (
            <g key={l.x}>
              <rect x={fx(l.x) - 9} y={fy(LEG)} width="18" height={LEG * S} fill="#fff" stroke={INK} strokeWidth="1.2" />
              <rect x={fx(l.x) - 14} y={floor - 4} width="28" height="4" fill={INK} />
            </g>
          ))}
        <rect x={fx(-w / 2)} y={fy(P.y1)} width={fw} height={h * S} fill="#fff" stroke={INK} strokeWidth="1.6" />
        {P.fronts.map((f) => (
          <g key={f.id}>
            <rect x={fx(f.x - f.w / 2)} y={fy(f.top)} width={f.w * S} height={f.h * S} fill={tone} fillOpacity="0.5" stroke={INK} strokeWidth="1.3" />
            {f.type === "door" && (
              // where it hangs: the lines meet at its hinges (a drawing's way)
              <path
                d={
                  f.hinge === "left"
                    ? `M${fx(f.x - f.w / 2)} ${fy((f.top + f.bottom) / 2)} L${fx(f.x + f.w / 2)} ${fy(f.top)} M${fx(f.x - f.w / 2)} ${fy((f.top + f.bottom) / 2)} L${fx(f.x + f.w / 2)} ${fy(f.bottom)}`
                    : `M${fx(f.x + f.w / 2)} ${fy((f.top + f.bottom) / 2)} L${fx(f.x - f.w / 2)} ${fy(f.top)} M${fx(f.x + f.w / 2)} ${fy((f.top + f.bottom) / 2)} L${fx(f.x - f.w / 2)} ${fy(f.bottom)}`
                }
                stroke={INK}
                strokeWidth="0.9"
                strokeDasharray="5 5"
                fill="none"
                opacity="0.55"
              />
            )}
          </g>
        ))}
        <Dim x1={fx(-w / 2)} y1={floor + 40} x2={fx(w / 2)} y2={floor + 40} label={inches(w)} />
        {/* the box at the left, the whole of it on its legs at the right */}
        <Dim x1={fx(-w / 2) - 34} y1={fy(P.y1)} x2={fx(-w / 2) - 34} y2={fy(LEG)} label={inches(h)} sub="box" side="left" />
        <Dim x1={fx(w / 2) + 34} y1={fy(P.y1)} x2={fx(w / 2) + 34} y2={floor} label={inches(h + LEG)} sub="with legs" side="right" />
      </svg>

      <svg viewBox={`0 0 ${SW} ${FH}`} role="img" aria-label={`Side of the cabinet: ${inches(d)} deep.`} className="pointer-events-none h-auto w-full">
        <line x1="8" y1={floor} x2={SW - 8} y2={floor} stroke={INK} strokeWidth="1.2" />
        {[P.zBack + 3, P.zFront - 3].map((z) => (
          <g key={z}>
            <rect x={sx(z) - 9} y={fy(LEG)} width="18" height={LEG * S} fill="#fff" stroke={INK} strokeWidth="1.2" />
            <rect x={sx(z) - 14} y={floor - 4} width="28" height="4" fill={INK} />
          </g>
        ))}
        {/* the box, its back and the fronts' thickness */}
        <rect x={sx(P.zBack)} y={fy(P.y1)} width={(P.zFront - P.zBack) * S} height={h * S} fill="#fff" stroke={INK} strokeWidth="1.6" />
        <rect x={sx(d / 2 - FRONT_T)} y={fy(P.y1 - 0.0625)} width={FRONT_T * S} height={(h - 0.125) * S} fill={tone} fillOpacity="0.5" stroke={INK} strokeWidth="1.3" />
        {/* the shelf and the drawer's divider, as lines */}
        {P.shelves.map((y) => (
          <line key={y} x1={sx(P.zBack + 0.25)} y1={fy(y)} x2={sx(P.zFront - 0.75)} y2={fy(y)} stroke={INK} strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
        ))}
        {P.dividerTop != null && <line x1={sx(P.zBack + 0.25)} y1={fy(P.dividerTop)} x2={sx(P.zFront)} y2={fy(P.dividerTop)} stroke={INK} strokeWidth="1.2" />}
        <Dim x1={sx(-d / 2)} y1={floor + 40} x2={sx(d / 2)} y2={floor + 40} label={inches(d)} />
        <g>{tag("Back", sx(P.zBack) + 4, fy(P.y1) - 10, "start")}</g>
        <g>{tag("Front", sx(d / 2) - 2, fy(P.y1) - 10, "end")}</g>
      </svg>
    </div>
  );
}
