// A filter chip with its count (the Projects page's rooms, the shop's
// kinds): bark when picked, a hairline otherwise. aria-pressed says which.
export default function Chip({ active, onClick, count, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 font-display text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 ${
        active ? "border-bark bg-bark text-cream" : "border-line bg-transparent text-ink hover:border-bark/50"
      }`}
    >
      {children}
      {count != null && <span className={`tabular-nums text-[12.5px] font-medium ${active ? "text-oak" : "text-muted"}`}>{count}</span>}
    </button>
  );
}
