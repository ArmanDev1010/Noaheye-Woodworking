import Eyebrow from "@/components/UI/Eyebrow";
import { EDGE, SECTION, TITLE, WRAP } from "@/components/UI/wrap";

// How an order from the shop goes (12-22), in four steps along a rail, as
// the homepage's steps are numbered: across from 900px, down the left under
// it.

const STEPS = [
  { title: "You pick it here", text: "The size, the wood or paint, the doors. The price shows as you pick, delivery in it." },
  { title: "We call you", text: "To go over it, match a paint color if you chose one, and set a day. Nothing is paid before." },
  { title: "We build it", text: "Cut on our CNC, its edges banded, put together and finished in our Los Angeles shop." },
  { title: "We bring it", text: "Delivered and set in place in your room. A vanity we hang on the wall and level." },
];

export default function ShopSteps({ className = "bg-stone" }) {
  return (
    <section className={`${EDGE} ${SECTION} ${className}`} aria-labelledby="steps-title">
      <div className={WRAP}>
        <div className="max-w-[40em]">
          <Eyebrow>Ordering</Eyebrow>
          <h2 id="steps-title" className={`pointer-events-none mt-4 text-ink ${TITLE}`}>
            How an order goes
          </h2>
        </div>
        <ol className="relative mt-12 grid grid-cols-[minmax(0,1fr)] gap-9 700:mt-14 900:grid-cols-4 900:gap-8 1440:gap-12">
          {/* the rail: down the circles under 900px, across them from it */}
          <span aria-hidden="true" className="pointer-events-none absolute bottom-6 left-[21px] top-6 w-px bg-ink/15 900:bottom-auto 900:left-6 900:right-6 900:top-[22px] 900:h-px 900:w-auto" />
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-5 900:block">
              <span className="pointer-events-none relative z-[1] grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white font-display text-[15px] font-semibold tabular-nums text-ink">
                {i + 1}
              </span>
              <div className="pointer-events-none min-w-0 pt-2 900:pt-6">
                <h3 className="font-display text-[17.5px] font-semibold leading-snug text-ink 1440:text-[19px]">{s.title}</h3>
                <p className="mt-2 max-w-[22em] text-pretty text-[15.5px] leading-relaxed text-muted 1440:text-[16.5px]">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
