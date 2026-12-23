"use client";

import { useEffect, useRef, useState } from "react";
import { PiPencilSimpleLine } from "react-icons/pi";
import { ASK_MS, AskPicture, DRAW_MS, DrawPicture } from "@/components/Shop/CustomPictures";
import PillButton from "@/components/UI/PillButton";

// "Made to measure" in the shop's list (12-23, the user's review of the shop
// as a store, point 4: "a banner or like a card that takes the size of 2
// items… make your custom piece", in the second row; redone the same day:
// "Decrease the height in desktop so its aligned with the other images… I
// like the bacground color and the colors overall. Maybe lets do something
// like we have when we click on the call to action btn in the site where 2
// options come fourth. The form and the 3d. And they have short
// animations", the button "Design your own custom piece"). On the bark, two
// cards wide: its title and the button, and the two ways to a piece of
// their own as the choice shows them (Shop/CustomPictures): telling us
// about it, or drawing it in 3D. From 1080px it's as tall as the cards'
// photos (a column's width: the list's item is a container), the title and
// the button on one row over the two pictures; on a phone one under the
// other, the button last. The pictures play once it's well in view and
// again when it's pointed at. The button does nothing yet (the user: "it
// would lead to nowhere… we will get to when we are done with the design").
// The site's pill, a pencil in its circle (the user: the square buttons
// weren't for the whole site).

const PLAY_MS = Math.max(ASK_MS, DRAW_MS);

export default function CustomTile({ className = "" }) {
  const root = useRef(null);
  const [run, setRun] = useState(0); // a new one plays the pictures again
  const at = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        at.current = performance.now();
        setRun(1);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // pointed at with a mouse, once a play is over: again
  const replay = (e) => {
    if (e.pointerType !== "mouse" || !run) return;
    const now = performance.now();
    if (now - at.current < PLAY_MS) return;
    at.current = now;
    setRun((r) => r + 1);
  };

  return (
    <div
      ref={root}
      onPointerEnter={replay}
      data-play={run ? "" : undefined}
      className={`custom-tile @container relative overflow-hidden rounded-[4px] bg-bark text-cream 1080:h-[calc((100cqw_-_20px)/2)] 1440:h-[calc((100cqw_-_28px)/2)] ${className}`}
    >
      <div className="grid h-full grid-cols-1 gap-y-5 px-5 pb-5 pt-6 [grid-template-areas:'title'_'pics'_'cta'] @min-[440px]:grid-cols-[minmax(0,1fr)_auto] @min-[440px]:grid-rows-[auto_minmax(0,1fr)] @min-[440px]:items-center @min-[440px]:gap-x-4 @min-[440px]:gap-y-3 @min-[440px]:p-4 @min-[440px]:[grid-template-areas:'title_cta'_'pics_pics'] @min-[600px]:p-5 @min-[600px]:gap-y-4 @min-[800px]:p-6">
        <div className="[grid-area:title]">
          <h3 className="pointer-events-none font-title text-[27px] font-[450] leading-[1.1] tracking-[-0.01em] @min-[440px]:text-[21px] @min-[600px]:text-[25px] @min-[800px]:text-[29px]">Made to measure</h3>
          <p className="pointer-events-none mt-2 max-w-[30em] text-pretty text-[15px] leading-[1.55] text-cream/80 @min-[440px]:hidden">
            Any piece here in your size and wood, or one that isn&apos;t here yet. Tell us about it, or draw it in 3D.
          </p>
        </div>
        <PillButton look="oak" size="sm" icon={PiPencilSimpleLine} className="[grid-area:cta] @max-[439px]:w-full @max-[439px]:justify-between">
          <span className="@max-[559px]:hidden">Design your own custom piece</span>
          <span className="@min-[560px]:hidden">Design your own</span>
        </PillButton>
        <div className="grid min-h-0 grid-cols-1 gap-2.5 [grid-area:pics] @min-[440px]:h-full @min-[440px]:self-stretch @min-[440px]:grid-cols-2 @min-[600px]:gap-3">
          <Panel label="Tell us about it">{run > 0 && <AskPicture key={run} className="h-full w-full" />}</Panel>
          <Panel label="Draw it in 3D" paper>
            {run > 0 && <DrawPicture key={run} className="h-full w-full" />}
          </Panel>
        </div>
      </div>
    </div>
  );
}

// one way, on the bark's darker ground: its name over its picture (under
// 1080px a height of its own; from 1080 the tile's rest: a container
// variant sorts after the breakpoints, so the tablet's is kept under 1080)
function Panel({ label, paper = false, children }) {
  return (
    <div className="pointer-events-none relative h-[190px] overflow-hidden rounded-[3px] bg-bark-deep 550:h-[220px] max-1080:@min-[440px]:h-[230px] 1080:h-auto 1080:min-h-0">
      {/* the 3D one on drafting paper, fading out at its edges */}
      {paper && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(rgb(203_165_113/0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(203_165_113/0.08)_1px,transparent_1px)] bg-[size:18px_18px] bg-center [mask-image:radial-gradient(ellipse_70%_70%_at_50%_55%,#000_35%,transparent_100%)]"
        />
      )}
      <p className="absolute left-3 top-2.5 font-display text-[11.5px] font-semibold text-cream/80 @min-[600px]:left-3.5 @min-[600px]:top-3 @min-[600px]:text-[12.5px]">{label}</p>
      <div className={`absolute inset-x-3 bottom-3 top-8 @min-[600px]:top-9 ${paper ? "@min-[600px]:inset-x-5" : ""}`}>{children}</div>
    </div>
  );
}
