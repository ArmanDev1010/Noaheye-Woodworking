import LOGO from "@/data/logo.json";

// Noaheye's logo (data/logo.json, rebuilt 12-04 from the badge on his
// Instagram): NOAHEYE in his geometric capitals with a saw blade for the
// O, his two peaks over the word (traced from the badge, scaled evenly; the
// right end cut straight where the badge's ring cuts it), WOODWORKING spaced
// out under it, without the badge's outer blade. In currentColor; size it by
// height. The saw turns as the page opens and on hover of a `.logo-link`
// (globals.css).
// `mark` draws the blade alone (the menu's watermark).
export default function Logo({ className = "", mark = false, title }) {
  if (mark) {
    return (
      <svg viewBox="0 0 100 100" className={className} fill="currentColor" aria-hidden="true">
        <path d={LOGO.mark.blade} fillRule="evenodd" />
      </svg>
    );
  }
  return (
    <svg
      viewBox={`0 0 ${LOGO.width} ${LOGO.height}`}
      className={className}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
    >
      <g transform={LOGO.transform} fillRule="evenodd">
        <path d={LOGO.peaks} />
        <path d={LOGO.word} />
        <path d={LOGO.saw.d} className="logo-saw" />
        <path d={LOGO.sub} />
      </g>
    </svg>
  );
}
