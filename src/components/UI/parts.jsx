// Shared pieces of every section.

// One padding for every section (LeTara's lesson: one gap between
// sections, measured, not eyeballed) and one width for its content.
export const SECTION = "relative py-24 1080:py-32";
export const WRAP = "mx-auto w-full max-w-[1240px] px-4 700:px-8";

// A section's label: its number, a short dimension line, its name, in the
// condensed face of a drawing's notes.
export function SectionLabel({ n, children, dark = false, className = "" }) {
  return (
    <p
      className={`pointer-events-none flex items-center gap-3 font-cond text-[13px] font-semibold uppercase tracking-[0.24em] ${
        dark ? "text-white/70" : "text-soft"
      } ${className}`}
    >
      <span className={dark ? "text-red-bright" : "text-red"}>{n}</span>
      <span aria-hidden="true" className={`dim h-[9px] w-9 ${dark ? "text-white/40" : "text-ink/35"}`} />
      <span>{children}</span>
    </p>
  );
}

export function H2({ children, className = "", id }) {
  return (
    <h2
      id={id}
      className={`pointer-events-none mt-5 text-balance font-head text-[32px] font-extrabold leading-[1.06] tracking-[-0.012em] 550:text-[40px] 1080:text-[50px] ${className}`}
    >
      {children}
    </h2>
  );
}

export function Lede({ children, dark = false, className = "" }) {
  return (
    <p
      className={`pointer-events-none mt-5 max-w-[36em] text-[17px] leading-relaxed 1080:text-[18px] ${
        dark ? "text-white/70" : "text-soft"
      } ${className}`}
    >
      {children}
    </p>
  );
}
