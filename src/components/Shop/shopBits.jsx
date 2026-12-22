// What the shop's pages share: a color as a swatch (a color, or a photo of
// the material Tigran added), the door styles as little doors.

// a color's swatch: its photo filling the circle, or its color
export function Swatch({ color, className = "h-10 w-10" }) {
  if (!color) return null;
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block shrink-0 rounded-full bg-cover bg-center shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)] ${className}`}
      style={color.src ? { backgroundImage: `url(${color.src})` } : { background: color.hex ?? "#ddd" }}
    />
  );
}

// a door in each style: flat with a bar pull, a Shaker frame, a channel
// instead of a pull (a choice whose id is one of these shows it)
export const DOOR_STYLES = ["slab", "shaker", "gola"];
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
