// What the shop's pages share: the finishes as swatches, the door styles as
// little doors.

// the finishes' swatches (the questions' colors, the woods with a little grain)
export const SWATCH = {
  white: "#f4f0e8",
  color: "#566a5b",
  oak: "linear-gradient(135deg, #e0c79c, #c9a56f 55%, #d9bb8b)",
  walnut: "linear-gradient(135deg, #8a6443, #694530 55%, #7e5a3b)",
};

// a door in each style: flat with a bar pull, a Shaker frame, a channel
// instead of a pull
export function DoorIcon({ style, className = "h-5 w-5" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`pointer-events-none shrink-0 ${className}`}>
      <rect x="5" y="3" width="14" height="18" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {style === "gola" && <path d="M5 7h14" stroke="currentColor" strokeWidth="2.6" />}
      {style === "shaker" && (
        <>
          <rect x="8" y="6" width="8" height="12" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M14.5 11v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {style === "slab" && <path d="M15.5 9v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}
