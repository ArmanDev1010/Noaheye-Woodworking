import { BUSINESS } from "@/data/business";

// Tigran's own wordmark, as his page sets it: "NoahEye" in Montserrat over
// "WOODWORKING" spaced wide. Text until his logo file comes. `size`: the
// name's height in px.
export default function Wordmark({ size = 22, className = "" }) {
  return (
    <span className={`pointer-events-none inline-flex flex-col leading-none ${className}`} aria-label={BUSINESS.name}>
      <span aria-hidden="true" className="font-head font-extrabold tracking-[0.005em]" style={{ fontSize: size }}>
        {BUSINESS.wordmark}
      </span>
      <span
        aria-hidden="true"
        className="font-cond font-semibold uppercase opacity-70"
        style={{ fontSize: Math.max(8.5, size * 0.42), letterSpacing: "0.34em", marginTop: size * 0.2 }}
      >
        {BUSINESS.wordmarkSub}
      </span>
    </span>
  );
}
