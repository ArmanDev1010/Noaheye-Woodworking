"use client";

import { useEffect, useRef, useState } from "react";
import { PiPencilSimpleLine } from "react-icons/pi";
import { WOODS } from "@/components/Shop/pieceShapes";
import PillButton from "@/components/UI/PillButton";
import { EDGE, WRAP } from "@/components/UI/wrap";
import { CUSTOM_PIECES } from "@/data/shop";

// The shop's wide banner, after every piece (12-23; redone a second time
// the same day, the user: "I dont like at all… Lets make the background
// not gray but rather with I told you about the custom piece just think fo
// something creative please", the custom piece being "a couple of
// questions… rather pieces… we get a rough idea and we call them").
// On the bark, edge to edge: "Have something else in mind?" and under it
// its answer as a sentence with blanks, as a form would have them: "A
// [walnut] [bench] for the [entryway], [60 inches long]." Each blank is
// underlined with what it asks under it (wood, piece, room, size), and
// every few seconds they roll to another piece someone could ask for
// (CUSTOM_PIECES, the same as the tile in the list), left to right as if
// answered one after another, each blank taking its new answer's width as
// it rolls (the words after it move along with it, never to another row:
// the rows are set, two from 700px, three on a phone). Beside it from 1080px (under it before) how
// it goes and "Design your own custom piece" (it does nothing yet). The
// words come up once a third of it is in view; it rolls only in view and
// with the tab shown, Reduce Motion or not (as the hero's rolling word).

const EVERY = 3400;
const NEXT = 150; // between one blank's roll and the next's

const ANSWERS = {
  wood: CUSTOM_PIECES.map((p) => WOODS[p.wood].name.toLowerCase()),
  piece: CUSTOM_PIECES.map((p) => p.piece),
  room: CUSTOM_PIECES.map((p) => p.room),
  size: CUSTOM_PIECES.map((p) => p.size),
};

export default function CustomBanner() {
  const root = useRef(null);
  const [s, setS] = useState({ at: 0, was: null, n: 0 });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let seen = false;
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (e.intersectionRatio >= 0.34) el.dataset.in = "go";
      },
      { threshold: [0, 0.34] },
    );
    io.observe(el);
    const id = setInterval(() => {
      if (!seen || document.hidden || el.dataset.in !== "go") return;
      setS((p) => ({ at: (p.at + 1) % CUSTOM_PIECES.length, was: p.at, n: p.n + 1 }));
    }, EVERY);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, []);

  const blank = (key, label, k) => <Blank key={key} words={ANSWERS[key]} label={label} s={s} delay={k * NEXT} />;

  return (
    <section ref={root} data-in="wait" className={`custom-banner relative isolate overflow-hidden bg-bark text-cream ${EDGE}`} aria-labelledby="custom-banner-title">
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.custom-banner .cb-rise{opacity:1!important}</style>" }} />
      <div className={`${WRAP} grid items-end gap-y-9 py-14 700:py-16 1080:grid-cols-[minmax(0,1fr)_minmax(0,340px)] 1080:gap-x-14 1080:py-[72px] 1440:grid-cols-[minmax(0,1fr)_minmax(0,380px)] 1440:gap-x-20`}>
        <div className="min-w-0">
          <h2
            id="custom-banner-title"
            className="cb-rise pointer-events-none font-title text-[21px] font-[450] leading-[1.2] tracking-[-0.005em] text-cream/80 700:text-[24px] 1440:text-[26px]"
          >
            Have something else in mind?
          </h2>
          {/* an example, for the eye: what it asks is said in the line beside it */}
          <p
            aria-hidden="true"
            className="cb-rise pointer-events-none mt-4 select-none font-title text-[27px] font-[400] leading-[1.9] tracking-[-0.012em] 400:text-[30px] 700:mt-5 700:text-[40px] 700:leading-[1.8] 1080:text-[44px] 1440:text-[52px]"
            style={{ "--d": "0.1s" }}
          >
            A {blank("wood", "wood", 0)} {blank("piece", "piece", 1)}
            <br /> for the {blank("room", "room", 2)},<br className="700:hidden" /> {blank("size", "size", 3)}.
          </p>
        </div>
        <div className="cb-rise 1080:pb-3" style={{ "--d": "0.2s" }}>
          <p className="pointer-events-none max-w-[30em] text-pretty text-[15.5px] leading-[1.6] text-cream/75 700:text-[16.5px]">
            Tell us the piece, its size and its wood in a few questions. We call you to go over it, then give you its price.
          </p>
          <PillButton look="oak" size="sm" icon={PiPencilSimpleLine} className="mt-6 max-550:w-full max-550:justify-between">
            <span className="max-550:hidden">Design your own custom piece</span>
            <span className="550:hidden">Design your own</span>
          </PillButton>
        </div>
      </div>
    </section>
  );
}

// a blank: its answer, rolling to the next one (`.roll`, as the hero's
// word), as wide as the answer shown, going to the next one's width as it
// rolls (each answer measured in its own font: `ruler`); an oak line just
// under it, what it asks under the line
function Blank({ words, label, s, delay }) {
  const ruler = useRef(null);
  const [widths, setWidths] = useState(null);
  useEffect(() => {
    const el = ruler.current;
    if (!el) return;
    const read = () => setWidths([...el.children].map((c) => c.getBoundingClientRect().width));
    read();
    document.fonts?.ready.then(read);
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const width = widths ? `calc(${widths[s.at].toFixed(1)}px + 0.08em)` : undefined;
  return (
    <span
      className="relative inline-block whitespace-nowrap border-b border-oak/50 align-baseline leading-[1.12] [overflow-x:clip]"
      style={{ width, transition: `width 0.65s var(--ease-out-soft) ${delay}ms` }}
    >
      <span ref={ruler} aria-hidden="true" className="invisible absolute left-0 top-0 flex italic">
        {words.map((w, i) => (
          <span key={i} className="whitespace-nowrap">
            {w}
          </span>
        ))}
      </span>
      <span className="roll italic text-oak" style={{ "--roll-d": `${delay}ms` }}>
        {s.was !== null && (
          <span key={`o${s.n}`} className="roll-out cb-roll">
            {words[s.was]}
          </span>
        )}
        <span key={`i${s.n}`} className={s.n ? "roll-in cb-roll" : undefined}>
          {words[s.at]}
        </span>
      </span>
      <span className="absolute left-0 top-[calc(100%+0.28em)] font-display text-[10px] font-semibold not-italic uppercase leading-none tracking-[0.16em] text-cream/55 700:text-[11px]">
        {label}
      </span>
    </span>
  );
}
