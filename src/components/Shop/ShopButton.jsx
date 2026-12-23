import Link from "next/link";

// The shop's buttons (12-23, the user's review of the shop as a store: "Add
// to Bag… not rounded… more serious, and please remove the icon… take
// inspiration from bucherer", "Add to Wish List… mrporter.com", the bag's
// "See the shop" not rounded, with no icon): square, their words alone in
// spaced capitals, as a store's. Only those: the rest of the site, the
// shop's other buttons and the bag's keep the pills (the user, 12-23: "I
// did not say for the whole site").
//   solid  ink, bark when pointed at (Add to bag, See the shop)
//   line   an ink outline, a light ink wash when pointed at (Add to wish
//          list)
//   light  white on a photo or the dark, oak when pointed at
// `full` takes the column's width. With `href` a link: the site's own
// through Next's Link, "#…" and the rest plain.
const LOOKS = {
  solid: "bg-ink text-white hover:bg-bark active:bg-bark-deep",
  line: "border border-ink text-ink hover:bg-ink/[0.06] active:bg-ink/10",
  light: "bg-white text-ink hover:bg-oak active:bg-oak-soft",
};
const SIZES = {
  xs: "h-9 px-4 text-[11px]",
  sm: "h-12 px-6 text-[12px]",
  md: "h-[54px] px-8 text-[12.5px]",
};

export default function ShopButton({ children, look = "solid", size = "md", full = false, href, className = "", type = "button", ...rest }) {
  const cls = `inline-flex select-none items-center justify-center whitespace-nowrap font-display font-semibold uppercase leading-none tracking-[0.16em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 ${
    full ? "w-full" : ""
  } ${SIZES[size]} ${LOOKS[look]} ${className}`;
  if (href && href.startsWith("/")) {
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}
