// The six builds' icons, as Tigran drew them on his welcome page: line
// drawings with a touch of red (the handles, the drawers, the drums).
const ICONS = {
  kitchens: (
    <>
      <path d="M6 8h36v10H6zM6 24h36v16H6zM18 8v10M30 8v10M18 24v16M30 24v16" />
      <path className="accent" d="M11 13h3M23 13h3M35 13h3" />
    </>
  ),
  vanities: (
    <>
      <path d="M10 6h28v10H10zM8 22h32v18H8zM24 22v18" />
      <path className="accent" d="M19 11h10M20 30v3M28 30v3" />
    </>
  ),
  closets: (
    <>
      <path d="M6 6h36v36H6zM18 6v36M30 6v36M6 14h12" />
      <path className="accent" d="M10 14v5M30 24h12M30 32h12" />
    </>
  ),
  laundry: (
    <>
      <path d="M6 6h36v10H6zM6 22h17v18H6zM25 22h17v18H25z" />
      <circle className="accent" cx="14.5" cy="31" r="4.5" />
      <circle className="accent" cx="33.5" cy="31" r="4.5" />
    </>
  ),
  "tv-walls": (
    <>
      <path d="M14 6h20v14H14zM4 26h40v12H4zM4 6h6v20M38 6h6v20" />
      <path className="accent" d="M20 32h8" />
    </>
  ),
  offices: (
    <>
      <path d="M4 20h40M8 20v20M40 20v20M30 20v20M30 29h10M8 6h32v8H8z" />
      <path className="accent" d="M34 24v2M34 33v2" />
    </>
  ),
};

export default function BuildIcon({ slug, className = "" }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`[&_.accent]:stroke-red ${className}`}
    >
      {ICONS[slug]}
    </svg>
  );
}
