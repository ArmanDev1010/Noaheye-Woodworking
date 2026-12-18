// The little title over a section's title (12-18, the user: "I would like
// the little title things to return, for example the projects page on top
// would say Our Work"): a few words in spaced capitals after a small oak
// diamond, the same mark as the hero's facts. `dark` on a dark ground,
// `center` over a centred title.
export default function Eyebrow({ children, dark = false, center = false, className = "", ...rest }) {
  return (
    <p
      className={`pointer-events-none flex items-center gap-2.5 font-display text-[11.5px] font-semibold uppercase leading-none tracking-[0.24em] 700:text-[12.5px] ${
        dark ? "text-oak" : "text-oak-deep"
      } ${center ? "justify-center" : ""} ${className}`}
      {...rest}
    >
      <span aria-hidden="true" className="h-[7px] w-[7px] shrink-0 rotate-45 bg-oak" />
      {children}
    </p>
  );
}
