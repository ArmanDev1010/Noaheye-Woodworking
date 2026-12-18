import LOGO from "@/data/logo.json";

// Noaheye's logo (12-18, Tigran's new mark): his monogram, an N drawn in
// outline with a second line inside it and an E of three drawer fronts with
// their knobs (redrawn from his picture on true 45s, one stroke, even gaps),
// beside the words kept from the first logo: NOAHEYE with a saw blade for
// the O, WOODWORKING spaced out under it. The mountains are gone (his word).
// The N, the knobs and the words in currentColor, the drawer fronts in oak
// (--logo-accent; darker where the logo stands on white). Size it by height.
// The saw turns as the page opens and on hover of a `.logo-link`
// (globals.css).
// `monogram` draws the N and E alone (the tab's icon has its own copy);
// `mark` draws the saw blade alone (the watermarks, the 404).
const ACCENT = "var(--logo-accent, #cba571)";

function Monogram() {
  const m = LOGO.monogram;
  return (
    <g fillRule="evenodd">
      <path d={m.n} />
      <path d={m.knobs} />
      <path d={m.drawers} fill={ACCENT} />
    </g>
  );
}

export default function Logo({ className = "", mark = false, monogram = false, title }) {
  const label = {
    role: title ? "img" : undefined,
    "aria-label": title,
    "aria-hidden": title ? undefined : "true",
  };
  if (mark) {
    return (
      <svg viewBox="0 0 100 100" className={className} fill="currentColor" aria-hidden="true">
        <path d={LOGO.mark.blade} fillRule="evenodd" />
      </svg>
    );
  }
  if (monogram) {
    return (
      <svg viewBox={`0 0 ${LOGO.monogram.width} ${LOGO.monogram.height}`} className={className} fill="currentColor" {...label}>
        <Monogram />
      </svg>
    );
  }
  return (
    <svg viewBox={`0 0 ${LOGO.width} ${LOGO.height}`} className={className} fill="currentColor" {...label}>
      <g transform={`scale(${LOGO.monogram.scale})`}>
        <Monogram />
      </g>
      <g transform={LOGO.words} fillRule="evenodd">
        <path d={LOGO.word} />
        <path d={LOGO.saw.d} className="logo-saw" />
        <path d={LOGO.sub} />
      </g>
    </svg>
  );
}
