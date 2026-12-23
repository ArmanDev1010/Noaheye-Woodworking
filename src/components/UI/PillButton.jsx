import Link from "next/link";
import { HiArrowUpRight } from "react-icons/hi2";

// The main button (round 4, the user: the navbar's "Free measure" looked
// insignificant, "make it look like the one we have in Vista or LeTara"):
// Vista's pill, its words and an arrow in a circle that turns on hover, in
// Noaheye's oak with the brown circle (`oak`, on the brown) or the brown
// with an oak circle (`bark`, on light); `ghost`, an outline on the dark
// (the hero's call button); `line`, Vista's outline on light. `shine`: Vista's band of light sweeping across
// it now and then (globals.css .shine). `center` puts the words in the
// middle of a full-width button; `center="phone"` only under 550px, where
// buttons stack full width (the hero's, 12-19, the user: "when the 2 call to
// action buttons are stacked… center it"); `center="600"` under 600px, for
// the shop's hero, whose two stack till then). `icon` takes the arrow's place (the phone
// on a call button; only the arrow turns on hover). With `href` it's a
// link: the site's own through Next's Link, tel: and the rest plain.
// `short`: the words under `shortUnder` (550, or 360 for a narrow phone),
// for a label too long there (the pill doesn't wrap, and a squeezed one hid
// its arrow: "Draw my laundry room in 3D" at 390, 12-22); 1280 for the
// navbar's when the bag and the heart are in it too.
// `center` for stacked buttons only: its padding, its dot's twin, its words
const STACKED = {
  phone: ["max-550:pl-2", "hidden max-550:block", "max-550:flex-1 max-550:text-center"],
  600: ["max-[600px]:pl-2", "hidden max-[600px]:block", "max-[600px]:flex-1 max-[600px]:text-center"],
};
const SHORT = { 550: ["max-550:hidden", "hidden max-550:inline"], 360: ["max-360:hidden", "hidden max-360:inline"], 1280: ["max-1280:hidden", "hidden max-1280:inline"] };
const LOOKS = {
  oak: { button: "bg-oak text-ink hover:bg-oak-soft", dot: "bg-bark text-oak" },
  bark: { button: "bg-bark text-cream hover:bg-bark-deep", dot: "bg-oak text-ink" },
  ghost: { button: "border border-cream/40 text-cream hover:border-cream hover:bg-cream/10", dot: "bg-cream text-ink" },
  // Vista's outline (12-13, the projects' "All projects"): a line round it on
  // light, filled bark when pointed at, its circle turning oak
  line: { button: "border border-ink/25 text-ink hover:border-bark hover:bg-bark hover:text-cream", dot: "bg-bark text-oak group-hover:bg-oak group-hover:text-ink" },
};
// in capitals since 12-06 (the user), so a little smaller and spaced
const SIZES = {
  sm: { button: "h-12 pl-5 pr-1.5 text-[12.5px]", center: "h-12 px-1.5 text-[12.5px]", dot: "h-9 w-9" },
  md: { button: "h-14 pl-7 pr-2 text-[13.5px]", center: "h-14 px-2 text-[13.5px]", dot: "h-10 w-10" },
};

export default function PillButton({ children, short, shortUnder = 550, look = "oak", size = "md", shine = false, center = false, icon: Icon, href, className = "", type = "button", ...rest }) {
  const l = LOOKS[look];
  const z = SIZES[size];
  const stack = STACKED[center] ?? null;
  const phone = Boolean(stack);
  const cls = `group relative inline-flex items-center gap-3 overflow-hidden rounded-full font-display font-semibold uppercase tracking-[0.1em] transition-[background-color,border-color,color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-oak/45 ${
    shine ? "shine" : ""
  } ${center && !phone ? z.center : z.button} ${phone ? stack[0] : ""} ${l.button} ${className}`;
  const inside = (
    <>
      {center && <span aria-hidden="true" className={`shrink-0 ${phone ? stack[1] : ""} ${z.dot}`} />}
      <span className={`relative z-[1] whitespace-nowrap ${center ? (phone ? stack[2] : "flex-1 text-center") : ""}`}>
        {short ? (
          <>
            <span className={SHORT[shortUnder][0]}>{children}</span>
            <span className={SHORT[shortUnder][1]}>{short}</span>
          </>
        ) : (
          children
        )}
      </span>
      <span
        aria-hidden="true"
        className={`relative z-[1] grid shrink-0 place-items-center rounded-full transition-[transform,translate,scale,rotate,background-color,color] duration-500 ease-[var(--ease-out-soft)] ${Icon ? "" : "group-hover:rotate-45"} ${z.dot} ${l.dot}`}
      >
        {Icon ? <Icon className="h-[17px] w-[17px]" /> : <HiArrowUpRight className="h-4 w-4" />}
      </span>
    </>
  );
  if (href && !href.startsWith("/")) {
    return (
      <a href={href} className={cls} {...rest}>
        {inside}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={cls} {...rest}>
        {inside}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} {...rest}>
      {inside}
    </button>
  );
}

// "Draw my laundry room in 3D" and the like: the room's words where they
// fit, "Draw my room in 3D" (the homepage's) where they don't: under 550px
// for the long ones (laundry room, home office, built-ins: ~340-360px wide),
// under 360 for the rest (kitchen, closet: ~290px)
export function shortCta(words, short = "Draw my room in 3D") {
  if (words === short) return {};
  return { short, shortUnder: words.length > 22 ? 550 : 360 };
}
